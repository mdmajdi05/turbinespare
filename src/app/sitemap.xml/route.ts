import { NextResponse } from 'next/server';
import { getCatalogMeta } from '@/lib/catalog/store';
import { PLATFORMS } from '@/lib/catalog/product-content';
import { BLOG_POSTS } from '@/lib/blog/posts';
import { escapeXml, sanitizeHttpBaseUrl } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

export async function GET() {
  const baseUrl = sanitizeHttpBaseUrl(process.env.APP_URL, 'https://turbinespare.com');
  const meta = getCatalogMeta();
  const chunkSize = 500;
  const totalChunks = Math.ceil(meta.totalProducts / chunkSize);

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

  const urls: string[] = [
    ...staticPaths.map((p) => `${baseUrl}${p}`),
    ...meta.categories.map((c) => `${baseUrl}/categories/${encodeURIComponent(c.slug)}`),
    ...meta.brands.map((b) => `${baseUrl}/brands/${encodeURIComponent(b.slug)}`),
    ...PLATFORMS.map((p) => `${baseUrl}/platforms/${encodeURIComponent(p.slug)}`),
    ...BLOG_POSTS.map((p) => `${baseUrl}/blog/${encodeURIComponent(p.slug)}`),
    ...Array.from({ length: totalChunks + 1 }, (_, i) => `${baseUrl}/sitemap/${i}`),
  ];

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
