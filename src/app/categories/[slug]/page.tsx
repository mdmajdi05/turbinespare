import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  getLiveCatalogMeta,
  getLiveCategoryBySlug,
  queryLiveCatalogProducts,
} from '@/lib/catalog/remote-store';
import { getCategoryCrossLinks } from '@/lib/seo/internal-links';
import { ProductCard } from '@/components/catalog/ProductCard';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema, createItemListSchema } from '@/lib/seo/schema';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { PaginationLinks } from '@/components/ui/PaginationLinks';

import FAQS from '@/data/faqs.json';
export const dynamic = 'force-dynamic';

interface CategorySlugPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params, searchParams }: CategorySlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const cat = await getLiveCategoryBySlug(slug);
  if (!cat) return { title: 'Category Not Found — TurbineSpare' };
  const page = Math.max(1, Number(sp.page || '1') || 1);
  const canonical = page > 1 ? `/categories/${encodeURIComponent(cat.slug)}?page=${page}` : `/categories/${encodeURIComponent(cat.slug)}`;
  return {
    title: `${cat.name} Spare Parts — TurbineSpare`,
    description: `${cat.description} Browse ${cat.count.toLocaleString()} indexed part numbers supplied globally.`,
    alternates: { canonical },
  };
}

export default async function CategorySlugPage({
  params,
  searchParams,
}: CategorySlugPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const cat = await getLiveCategoryBySlug(slug);
  if (!cat) notFound();

  const page = Math.max(1, Number(sp.page || '1') || 1);
  const [{ brands }, data] = await Promise.all([
    getLiveCatalogMeta(),
    queryLiveCatalogProducts({
      categories: [cat.slug],
      page,
      limit: 50,
    }),
  ]);
  const categoryBrands = brands.filter((b) => b.categories.includes(cat.name));

  const itemList = createItemListSchema(
    `${cat.name} spare part catalogue records`,
    data.items.map((item) => ({ name: `${item.oem} ${item.part} — ${item.title}`, path: `/products/${item.slug}`, description: item.description }))
  );

  return (
    <div className="py-6 pb-16">
      <StructuredData data={[createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Categories', path: '/categories' }, { name: cat.name, path: `/categories/${cat.slug}` }]), itemList]} />
      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-8">
        <div className="flex items-center gap-2 text-xs text-muted">
          <Link href="/categories" className="inline-flex items-center gap-1 font-semibold hover:text-primary">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Categories</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-primary">{cat.name}</span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-col gap-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="font-mono text-xs font-semibold text-accent  tracking-normal">
                System Category
              </div>
              <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">{cat.name}</h1>
              <p className="text-sm text-muted mt-1.5 leading-relaxed">{cat.description}</p>
              <QuickAnswer>
                The {cat.name} page groups matching reference records in the TurbineSpare catalogue. Use the listed part numbers, OEM names, and descriptions to narrow your search, then provide the exact equipment model and revision in an RFQ to confirm application and supply details.
              </QuickAnswer>
            </div>
            <RfqTrigger className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap">
              Request {cat.short} quote <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </RfqTrigger>
          </div>

          {cat.subTypes && cat.subTypes.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border">
              <span className="font-mono text-[11px] font-semibold text-muted  mr-1">
                Sub-Systems:
              </span>
              <Link
                href={`/categories/${cat.slug}`}
                className="px-3.5 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold"
              >
                All {cat.short}
              </Link>
              {cat.subTypes.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/categories/${cat.slug}/${sub.slug}`}
                  className="px-3.5 py-1.5 rounded-lg bg-background border border-border hover:border-primary text-primary text-xs font-semibold transition-colors"
                >
                  {sub.label}
                </Link>
              ))}
            </div>
          )}

          {categoryBrands.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-[11px] font-semibold text-muted  mr-1">
                Supported OEMs:
              </span>
              {categoryBrands.slice(0, 12).map((b) => (
                <Link
                  key={b.slug}
                  href={`/brands/${b.slug}`}
                  className="font-semibold text-accent hover:text-primary hover:underline"
                >
                  {b.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {data.items.map((item) => (
            <ProductCard key={item.id} part={item} compact />
          ))}
        </div>

        {data.totalPages > 1 && (
          <div className="bg-surface border border-border rounded-2xl px-5 py-3.5 flex items-center justify-between text-xs shadow-sm">
            <div className="text-muted tabular-nums">
              Page <strong className="text-primary">{data.page.toLocaleString()}</strong> of{' '}
              <strong className="text-primary">{data.totalPages.toLocaleString()}</strong>
            </div>
            <div className="flex items-center gap-2">
              {data.page > 1 && (
                <Link
                  href={`/categories/${cat.slug}?page=${data.page - 1}`}
                  className="px-4 py-1.5 rounded-lg border border-border hover:border-primary text-primary font-semibold"
                >
                  Previous
                </Link>
              )}
              {data.page < data.totalPages && (
                <Link
                  href={`/categories/${cat.slug}?page=${data.page + 1}`}
                  className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}

        <FaqSection questions={FAQS.categoryDetail} variables={{ 'cat.name': cat.name, 'cat.description': cat.description }} />

        <PaginationLinks page={data.page} totalPages={data.totalPages} totalItems={data.total} pageSize={50} baseHref={`/categories/${cat.slug}`} itemLabel={`${cat.name} parts`} />
        <InternalLinksBlock links={getCategoryCrossLinks(cat.name)} />
      </div>
    </div>
  );
}
