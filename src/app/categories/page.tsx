import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Layers, Search } from 'lucide-react';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { getLiveCatalogMeta } from '@/lib/catalog/remote-store';
import { getCategoryShortTag } from '@/lib/catalog/product-content';
import { CategoryIconPanel } from '@/components/ui/CategoryIcon';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { PaginationLinks } from '@/components/ui/PaginationLinks';
import { createBreadcrumbSchema, createItemListSchema } from '@/lib/seo/schema';
import { sanitizeSearchText } from '@/lib/security/sanitize';

import FAQS from '@/data/faqs.json';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 24;

interface CategoriesPageProps {
  searchParams: Promise<{ page?: string; q?: string }>;
}

export async function generateMetadata({ searchParams }: CategoriesPageProps): Promise<Metadata> {
  const sp = await searchParams;
  const page = Math.max(1, Math.floor(Number(sp.page || '1') || 1));
  const { totalCategories, categories } = await getLiveCatalogMeta();
  const count = totalCategories ?? categories.length;
  return {
    title: page > 1 ? `Spare Parts Categories — Page ${page} | TurbineSpare` : 'Industrial & Gas Turbine Spare Parts Categories | TurbineSpare',
    description: `Explore ${count.toLocaleString()}+ industrial and gas turbine spare-part categories including controls, instrumentation, pumps, valves, seals, and turbine components.`,
    alternates: { canonical: page > 1 ? `/categories?page=${page}` : '/categories' },
  };
}

export default async function CategoriesPage({ searchParams }: CategoriesPageProps) {
  const sp = await searchParams;
  const q = sanitizeSearchText(sp.q, 80);
  const page = Math.max(1, Math.min(1000, Math.floor(Number(sp.page || '1') || 1)));

  const { totalProducts, totalCategories, categories } = await getLiveCatalogMeta();
  const totalDisplay = totalCategories ?? categories.length;

  const filtered = q
    ? categories.filter(
        (c) =>
          c.name.toLowerCase().includes(q.toLowerCase()) ||
          c.slug.toLowerCase().includes(q.toLowerCase()) ||
          c.description.toLowerCase().includes(q.toLowerCase())
      )
    : categories;

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);
  const baseHref = q ? `/categories?q=${encodeURIComponent(q)}` : '/categories';

  const categoryList = createItemListSchema(
    'TurbineSpare industrial spare part categories',
    pageItems.map((cat) => ({
      name: cat.name,
      path: `/categories/${encodeURIComponent(cat.slug)}`,
      description: cat.description,
    }))
  );

  return (
    <div className="py-6 pb-16">
      <StructuredData
        data={[
          createBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Categories', path: '/categories' },
          ]),
          categoryList,
        ]}
      />

      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-6">
        {/* Hero Header */}
        <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-primary to-[#0d3b42] text-white rounded-2xl p-6 sm:p-8 lg:p-10 shadow-md flex flex-col gap-5">
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold text-accent-contrast backdrop-blur-sm">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Product Categories</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold mt-3 text-balance">
                Industrial &amp; Turbine Spare Categories
              </h1>
              <p className="text-sm text-muted-inverse mt-2 leading-relaxed">
                Explore <span className="font-semibold text-white tabular-nums">{totalDisplay.toLocaleString()}</span> active industrial and gas turbine equipment categories.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover whitespace-nowrap shadow-sm"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <form action="/categories" method="get" className="relative z-10 flex flex-col sm:flex-row gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search category (e.g. Turbine, Valves, Sensors, Bearings)..."
                aria-label="Search categories"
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
                href="/categories"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/25 px-4 text-xs font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
              >
                Clear
              </Link>
            )}
          </form>
        </section>

        <QuickAnswer>
          TurbineSpare organizes its indexed gas turbine and industrial spare-part records into {totalDisplay.toLocaleString()} categories. Browse each category to inspect matching sub-types, listed part numbers, and submit an RFQ for pricing and lead times.
        </QuickAnswer>

        {/* Premium SVG Category Cards Grid */}
        {pageItems.length === 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-10 text-center flex flex-col items-center gap-3">
            <Layers className="w-8 h-8 text-muted" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-primary">No categories matched your search</h2>
            <p className="text-sm text-muted max-w-md">
              Try a different keyword or reset the search to see all available categories.
            </p>
            <Link
              href="/categories"
              className="mt-1 inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent px-5 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              View All Categories
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {pageItems.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${encodeURIComponent(cat.slug)}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-lg"
              >
                {/* Top accent shimmer bar on hover */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-cyan-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <CategoryIconPanel
                  category={cat.name || cat.slug}
                  badge={cat.count > 0 ? `${cat.count.toLocaleString()} parts` : getCategoryShortTag(cat.name)}
                  size="md"
                />

                <div className="mt-4 flex flex-1 flex-col gap-2.5 px-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-semibold leading-snug text-primary transition-colors group-hover:text-accent">
                      {cat.name}
                    </h2>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background text-muted transition-all duration-200 group-hover:bg-accent group-hover:text-white">
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="flex-1 text-xs leading-relaxed text-muted line-clamp-2">
                    {cat.description}
                  </p>

                  <div className="mt-1 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                    <span className="rounded-md bg-background px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                      {getCategoryShortTag(cat.name)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                      Explore category <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <PaginationLinks
          page={safePage}
          totalPages={totalPages}
          totalItems={total}
          pageSize={PAGE_SIZE}
          baseHref={baseHref}
          itemLabel="categories"
        />

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
        <FaqSection
          questions={FAQS.categories}
        />
      </div>
    </div>
  );
}
