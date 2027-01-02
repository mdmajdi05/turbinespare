import { NextResponse } from 'next/server';
import { getProductSlugChunk } from '@/lib/catalog/store';
import { getLiveCatalogMeta } from '@/lib/catalog/remote-store';
import { fetchRemoteProducts } from '@/lib/catalog/remote-api';
import { getAllowedBrands, getAllowedCategories } from '@/lib/catalog/allowlist';
import {
  getRecordedBrandSlugs,
  getRecordedCategorySlugs,
  getRecordedProductSlugs,
} from '@/lib/catalog/slug-map';
import { PLATFORMS } from '@/lib/catalog/product-content';
import { BLOG_POSTS } from '@/lib/blog/posts';
import { escapeXml, sanitizeHttpBaseUrl } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

const CHUNK_SIZE = 40000;
const API_PAGE_SIZE = 100;
// Bounded per-request remote fetch to stay safe under request timeouts & 10,000 RPM.
const MAX_REMOTE_PAGES_PER_REQUEST = 50;
const REMOTE_CONCURRENCY = 5;

interface SitemapChunkRouteContext {
  params: Promise<{ id: string }>;
}

async function fetchLiveProductSlugsForChunk(chunkIndex: number): Promise<string[]> {
  const startApiPage = Math.floor((chunkIndex * CHUNK_SIZE) / API_PAGE_SIZE) + 1;
  const endApiPage = startApiPage + MAX_REMOTE_PAGES_PER_REQUEST - 1;
  const slugs: string[] = [];

  for (let p = startApiPage; p <= endApiPage; p += REMOTE_CONCURRENCY) {
    const batch: Promise<Awaited<ReturnType<typeof fetchRemoteProducts>>>[] = [];
    for (let i = 0; i < REMOTE_CONCURRENCY && p + i <= endApiPage; i++) {
      batch.push(fetchRemoteProducts({ page: p + i, limit: API_PAGE_SIZE }));
    }
    const results = await Promise.all(batch);
    let gotAny = false;
    for (const res of results) {
      if (res && res.items.length > 0) {
        gotAny = true;
        for (const item of res.items) {
          if (item.slug) slugs.push(item.slug);
        }
      }
    }
    if (!gotAny) break;
  }

  return slugs;
}

export async function GET(_request: Request, { params }: SitemapChunkRouteContext) {
  const { id } = await params;
  const meta = await getLiveCatalogMeta();
  const totalProductChunks = Math.max(1, Math.ceil(meta.totalProducts / CHUNK_SIZE));
  const cleanId = id.replace(/\.xml$/i, '');
  const chunkId = /^\d+$/.test(cleanId) ? Number(cleanId) : Number.NaN;

  if (!Number.isSafeInteger(chunkId) || chunkId < 0 || chunkId > totalProductChunks) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const baseUrl = sanitizeHttpBaseUrl(process.env.APP_URL, 'https://turbinespare.com');
  const staticPaths = [
    '/',
    '/products',
    '/categories',
    '/brands',
    '/platforms',
    '/part-numbers',
    '/services',
    '/blog',
    '/faq',
    '/about',
    '/contact',
    '/disclaimer',
    '/privacy',
    '/terms',
  ];

  let urls: string[];
  if (chunkId === 0) {
    const categorySlugs = Array.from(
      new Set([
        ...meta.categories.map((c) => c.slug),
        ...getRecordedCategorySlugs(),
        ...getAllowedCategories().list.map((c) => c.slug),
      ])
    ).filter(Boolean);

    const brandSlugs = Array.from(
      new Set([
        ...meta.brands.map((b) => b.slug),
        ...getRecordedBrandSlugs(),
        ...getAllowedBrands().list.map((b) => b.slug),
      ])
    ).filter(Boolean);

    urls = [
      ...staticPaths.map((path) => `${baseUrl}${path}`),
      ...categorySlugs.map((slug) => `${baseUrl}/categories/${encodeURIComponent(slug)}`),
      ...brandSlugs.map((slug) => `${baseUrl}/brands/${encodeURIComponent(slug)}`),
      ...PLATFORMS.map((platform) => `${baseUrl}/platforms/${encodeURIComponent(platform.slug)}`),
      ...BLOG_POSTS.map((post) => `${baseUrl}/blog/${encodeURIComponent(post.slug)}`),
    ];
  } else {
    const chunkIndex = chunkId - 1;
    const liveSlugs = await fetchLiveProductSlugsForChunk(chunkIndex);
    const recordedStart = chunkIndex * CHUNK_SIZE;
    const recordedSlice = getRecordedProductSlugs().slice(
      recordedStart,
      recordedStart + CHUNK_SIZE
    );
    const fallbackSlugs = getProductSlugChunk(chunkIndex, CHUNK_SIZE).map((p) => p.slug);

    // Deduplicate across live fetched slugs, server Map registry, and local 20k fallback.
    const merged = Array.from(new Set([...liveSlugs, ...recordedSlice, ...fallbackSlugs])).slice(
      0,
      CHUNK_SIZE
    );
    urls = merged.map((slug) => `${baseUrl}/products/${encodeURIComponent(slug)}`);
  }

  const lastmod = new Date().toISOString().split('T')[0];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (loc) => `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}
