import type { Metadata } from 'next';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getCatalogMeta, getProductSlugChunk } from '@/lib/catalog/store';
import { PLATFORMS } from '@/lib/catalog/product-content';
import { BLOG_POSTS } from '@/lib/blog/posts';

export const dynamic = 'force-dynamic';

interface SitemapChunkPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: SitemapChunkPageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `HTML Sitemap Directory — Section ${id} — TurbineSpare`,
    description:
      'Complete crawlable directory of TurbineSpare categories, OEM brands, platforms, technical guides, and indexed spare part datasheets.',
  };
}

export default async function SitemapChunkPage({ params }: SitemapChunkPageProps) {
  const { id } = await params;
  const meta = getCatalogMeta();
  const chunkSize = 500;
  const totalProductChunks = Math.ceil(meta.totalProducts / chunkSize);
  const chunkId = /^\d+$/.test(id) ? Number(id) : Number.NaN;

  if (!Number.isSafeInteger(chunkId) || chunkId < 0 || chunkId > totalProductChunks) {
    notFound();
  }

  const products = chunkId > 0 ? getProductSlugChunk(chunkId - 1, chunkSize) : [];

  return (
    <div className="py-6 pb-16">
      <StructuredData
        data={createBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'HTML Sitemap', path: `/html-sitemap/${chunkId}` },
        ])}
      />
      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-6">
        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              HTML Directory Index · Chunk {chunkId}
            </span>
            <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
              {chunkId === 0
                ? 'Core Directories, Categories, Brands & Guides'
                : `Indexed Part Number Datasheets (Slice ${chunkId} of ${totalProductChunks})`}
            </h1>
          </div>
          <Link
            href="/sitemap.xml"
            className="px-4 py-2 rounded-lg bg-background border border-border hover:border-primary font-mono text-xs font-semibold text-primary"
          >
            View XML Sitemap →
          </Link>
        </div>

        {/* Chunk Switcher */}
        <div className="bg-surface border border-border rounded-2xl p-4 flex flex-wrap items-center gap-1.5 shadow-sm">
          <Link
            href="/html-sitemap/0"
            className={
              chunkId === 0
                ? 'px-3 py-1.5 rounded-lg bg-primary text-white font-mono text-xs font-semibold'
                : 'px-3 py-1.5 rounded-lg bg-background hover:bg-accent-soft text-primary font-mono text-xs font-semibold'
            }
          >
            0 · Directories
          </Link>
          {Array.from({ length: Math.min(24, totalProductChunks) }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={`/html-sitemap/${n}`}
              className={
                chunkId === n
                  ? 'px-2.5 py-1.5 rounded-lg bg-primary text-white font-mono text-xs font-semibold'
                  : 'px-2.5 py-1.5 rounded-lg bg-background hover:bg-accent-soft text-foreground font-mono text-xs font-semibold'
              }
            >
              {n}
            </Link>
          ))}
          {totalProductChunks > 24 && (
            <span className="font-mono text-xs text-muted px-2">
              … {totalProductChunks} total SKU slices ({meta.totalProducts.toLocaleString()} parts)
            </span>
          )}
        </div>

        {chunkId === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-3">
              <h2 className="text-base font-semibold text-primary">System Categories</h2>
              <ul className="flex flex-col gap-2 text-xs">
                {meta.categories.map((c) => (
                  <li key={c.slug} className="flex justify-between gap-2">
                    <Link
                      href={`/categories/${c.slug}`}
                      className="font-semibold text-accent hover:underline"
                    >
                      {c.name}
                    </Link>
                    <span className="font-mono text-muted tabular-nums">
                      {c.count.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-3">
              <h2 className="text-base font-semibold text-primary">
                OEM Manufacturers ({meta.brands.length})
              </h2>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                {meta.brands.map((b) => (
                  <li key={b.slug} className="whitespace-normal break-words">
                    <Link
                      href={`/brands/${b.slug}`}
                      className="font-semibold text-accent hover:underline"
                    >
                      {b.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-3">
              <h2 className="text-base font-semibold text-primary">Platforms, Services &amp; Guides</h2>
              <ul className="flex flex-col gap-2 text-xs">
                {PLATFORMS.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/platforms/${p.slug}`}
                      className="font-semibold text-accent hover:underline"
                    >
                      {p.tag} — {p.title}
                    </Link>
                  </li>
                ))}
                {BLOG_POSTS.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="font-semibold text-primary hover:text-accent hover:underline"
                    >
                      Guide: {post.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4 border-b border-border pb-3 text-xs">
              <span className="font-mono text-muted tabular-nums">
                Showing {products.length} part datasheets for slice #{chunkId}
              </span>
              <div className="flex items-center gap-3">
                {chunkId > 1 && (
                  <Link
                    href={`/html-sitemap/${chunkId - 1}`}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:text-accent"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prev Slice</span>
                  </Link>
                )}
                {chunkId < totalProductChunks && (
                  <Link
                    href={`/html-sitemap/${chunkId + 1}`}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:text-accent"
                  >
                    <span>Next Slice</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            {products.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted">
                No SKU records in this slice.{' '}
                <Link href="/html-sitemap/1" className="font-semibold text-accent underline">
                  Go to Slice 1 →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 text-xs">
                {products.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${encodeURIComponent(item.slug)}`}
                    className="px-3 py-2 rounded-lg bg-background/60 hover:bg-accent-soft border border-border hover:border-accent-line whitespace-normal break-words transition-colors"
                  >
                    <span className="font-mono font-semibold text-primary">{item.part}</span>{' '}
                    <span className="text-muted">· {item.oem}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
