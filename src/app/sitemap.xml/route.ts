import { NextResponse } from 'next/server';
import { getCatalogMeta } from '@/lib/catalog/store';
import { PLATFORMS } from '@/lib/catalog/product-content';
import { BLOG_POSTS } from '@/lib/blog/posts';
import { escapeXml, sanitizeHttpBaseUrl } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

export async function GET() {
  const baseUrl = sanitizeHttpBaseUrl(process.env.APP_URL, 'https://turbinespare.com');
  const meta = getCatalogMeta();
  const chunkSize = 10000;
  const totalProductChunks = Math.ceil(meta.totalProducts / chunkSize);
  const sitemapUrls = Array.from(
    { length: totalProductChunks + 1 },
    (_, id) => `${baseUrl}/sitemap/${id}.xml`
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map((loc) => `  <sitemap>\n    <loc>${escapeXml(loc)}</loc>\n  </sitemap>`)
  .join('\n')}
</sitemapindex>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
