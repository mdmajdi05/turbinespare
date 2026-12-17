import { NextResponse } from 'next/server';
import { getCatalogMeta, getProductSlugChunk } from '@/lib/catalog/store';
import { PLATFORMS } from '@/lib/catalog/product-content';
import { BLOG_POSTS } from '@/lib/blog/posts';
import { escapeXml, sanitizeHttpBaseUrl } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

interface SitemapChunkRouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: SitemapChunkRouteContext) {
  const { id } = await params;
  const meta = getCatalogMeta();
  const chunkSize = 10000;
  const totalProductChunks = Math.ceil(meta.totalProducts / chunkSize);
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

  const urls =
    chunkId === 0
      ? [
          ...staticPaths.map((path) => `${baseUrl}${path}`),
          ...meta.categories.map((category) => `${baseUrl}/categories/${encodeURIComponent(category.slug)}`),
          ...meta.brands.map((brand) => `${baseUrl}/brands/${encodeURIComponent(brand.slug)}`),
          ...PLATFORMS.map((platform) => `${baseUrl}/platforms/${encodeURIComponent(platform.slug)}`),
          ...BLOG_POSTS.map((post) => `${baseUrl}/blog/${encodeURIComponent(post.slug)}`),
        ]
      : getProductSlugChunk(chunkId - 1, chunkSize).map(
          (product) => `${baseUrl}/products/${encodeURIComponent(product.slug)}`
        );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (loc) => `  <url>
    <loc>${escapeXml(loc)}</loc>
    <changefreq>weekly</changefreq>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
