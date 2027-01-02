import { NextResponse } from 'next/server';
import { getLiveCatalogMeta } from '@/lib/catalog/remote-store';
import { escapeXml, sanitizeHttpBaseUrl } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

const SITEMAP_PRODUCTS_PER_FILE = 40000;

export async function GET() {
  const baseUrl = sanitizeHttpBaseUrl(process.env.APP_URL, 'https://turbinespare.com');
  const meta = await getLiveCatalogMeta();
  const totalProductChunks = Math.max(1, Math.ceil(meta.totalProducts / SITEMAP_PRODUCTS_PER_FILE));
  const lastmod = new Date().toISOString().split('T')[0];

  const sitemapUrls = Array.from(
    { length: totalProductChunks + 1 },
    (_, id) => `${baseUrl}/sitemap/${id}.xml`
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (loc) => `  <sitemap>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>`
  )
  .join('\n')}
</sitemapindex>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
