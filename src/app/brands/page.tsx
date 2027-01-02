import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Building2, Search, ShieldCheck } from 'lucide-react';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { getLiveCatalogMeta, queryLiveBrands } from '@/lib/catalog/remote-store';
import { FaqSection } from '@/components/seo/FaqSection';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { StructuredData } from '@/components/seo/StructuredData';
import { PaginationLinks } from '@/components/ui/PaginationLinks';
import { createBreadcrumbSchema, createItemListSchema } from '@/lib/seo/schema';
import { sanitizeSearchText } from '@/lib/security/sanitize';

import FAQS from '@/data/faqs.json';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 48;

interface BrandsPageProps {
  searchParams: Promise<{ page?: string; q?: string }>;
}

export async function generateMetadata({ searchParams }: BrandsPageProps): Promise<Metadata> {
  const sp = await searchParams;
  const page = Math.max(1, Math.floor(Number(sp.page || '1') || 1));
  const { totalBrands, brands } = await getLiveCatalogMeta();
  const count = totalBrands ?? brands.length;
  return {
    title: page > 1 ? `OEM Brands Directory — Page ${page} | TurbineSpare` : 'OEM Brands & Manufacturer Spare Parts Directory | TurbineSpare',
    description: `Browse ${count.toLocaleString()}+ OEM manufacturer entries, indexed part references, and dedicated brand catalogue pages.`,
    alternates: { canonical: page > 1 ? `/brands?page=${page}` : '/brands' },
  };
}

function getBrandMonogram(name: string): string {
  const words = name.trim().split(/[\s\-&]+/).filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export default async function BrandsPage({ searchParams }: BrandsPageProps) {
  const sp = await searchParams;
  const q = sanitizeSearchText(sp.q, 80);
  const page = Math.max(1, Math.min(10000, Math.floor(Number(sp.page || '1') || 1)));

  const [meta, brandsResult] = await Promise.all([
    getLiveCatalogMeta(),
    queryLiveBrands({ page, limit: PAGE_SIZE, q: q || undefined }),
  ]);

  const totalDisplay = meta.totalBrands ?? brandsResult.total;
  const baseHref = q ? `/brands?q=${encodeURIComponent(q)}` : '/brands';

  const brandList = createItemListSchema(
    'TurbineSpare OEM manufacturer directory',
    brandsResult.items.map((brand) => ({
      name: brand.name,
      path: `/brands/${encodeURIComponent(brand.slug)}`,
      description: brand.description,
    }))
  );

  return (
    <div className="py-6 pb-16">
      <StructuredData
        data={[
          createBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Brands', path: '/brands' },
          ]),
          brandList,
        ]}
      />

      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-6">
        {/* Hero Header */}
        <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-primary to-[#0d3b42] text-white rounded-2xl p-6 sm:p-8 lg:p-10 shadow-md flex flex-col gap-5">
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold text-accent-contrast backdrop-blur-sm">
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>OEM Directory</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold mt-3 text-balance">
                OEM Brands &amp; Manufacturers
              </h1>
              <p className="text-sm text-muted-inverse mt-2 leading-relaxed">
                Search and browse <span className="font-semibold text-white tabular-nums">{totalDisplay.toLocaleString()}+</span> industrial, gas turbine, and aerospace manufacturers with server-side pagination.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover whitespace-nowrap shadow-sm"
            >
              <span>Browse All Products</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <form action="/brands" method="get" className="relative z-10 flex flex-col sm:flex-row gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search OEM brand (e.g. GE, Siemens, Honeywell, ABB)..."
                aria-label="Search OEM brands"
                className="min-h-11 w-full rounded-lg border border-white/15 bg-white pl-10 pr-4 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap"
            >
              Search
            </button>
            {q && (
              <Link
                href="/brands"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/25 px-4 text-xs font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
              >
                Clear
              </Link>
            )}
          </form>
        </section>

        <QuickAnswer>
          TurbineSpare indexes {totalDisplay.toLocaleString()}+ OEM manufacturers across gas turbine, power generation, instrumentation, and industrial plant equipment. Select any brand below to view its spare parts, or search by manufacturer name.
        </QuickAnswer>

        {/* Result Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>
            {q ? (
              <>
                Showing results for <strong className="text-primary">&ldquo;{q}&rdquo;</strong> —{' '}
                <strong className="text-primary tabular-nums">{brandsResult.total.toLocaleString()}</strong> matching brands
              </>
            ) : (
              <>
                Page <strong className="text-primary tabular-nums">{brandsResult.page}</strong> of{' '}
                <strong className="text-primary tabular-nums">{brandsResult.totalPages.toLocaleString()}</strong> ({brandsResult.total.toLocaleString()} total brands)
              </>
            )}
          </span>
          {brandsResult.totalPages > 1 && (
            <span className="font-mono text-[11px] tabular-nums">{PAGE_SIZE} brands / page</span>
          )}
        </div>

        {/* Premium Brand Cards Grid */}
        {brandsResult.items.length === 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-10 text-center flex flex-col items-center gap-3">
            <Building2 className="w-8 h-8 text-muted" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-primary">No brands matched your search</h2>
            <p className="text-sm text-muted max-w-md">
              Try a shorter manufacturer name or reset the filter to browse the full OEM directory.
            </p>
            <Link
              href="/brands"
              className="mt-1 inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent px-5 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              View All Brands
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {brandsResult.items.map((brand) => (
              <Link
                key={brand.slug}
                href={`/brands/${encodeURIComponent(brand.slug)}`}
                className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background font-mono text-xs font-semibold text-primary transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                      {getBrandMonogram(brand.name)}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold leading-snug text-primary line-clamp-2 transition-colors group-hover:text-accent">
                        {brand.name}
                      </h2>
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted">
                        <ShieldCheck className="h-3 w-3 text-accent shrink-0" aria-hidden="true" />
                        <span className="truncate">{brand.group}</span>
                      </div>
                    </div>
                  </div>

                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                  <span className="text-[11px] font-medium text-muted">OEM Manufacturer</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                    View catalogue <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <PaginationLinks
          page={brandsResult.page}
          totalPages={brandsResult.totalPages}
          totalItems={brandsResult.total}
          pageSize={PAGE_SIZE}
          baseHref={baseHref}
          itemLabel="brands"
        />

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
        <FaqSection questions={FAQS.brands} variables={{ 'brands.length': totalDisplay }} />
      </div>
    </div>
  );
}
