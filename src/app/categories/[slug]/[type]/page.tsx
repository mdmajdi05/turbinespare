import type { Metadata } from 'next';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getLiveCategoryBySlug, queryLiveCatalogProducts } from '@/lib/catalog/remote-store';
import { ProductCard } from '@/components/catalog/ProductCard';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema, createItemListSchema } from '@/lib/seo/schema';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { PaginationLinks } from '@/components/ui/PaginationLinks';

import FAQS from '@/data/faqs.json';
export const dynamic = 'force-dynamic';

interface CategoryTypePageProps {
  params: Promise<{ slug: string; type: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params, searchParams }: CategoryTypePageProps): Promise<Metadata> {
  const { slug, type } = await params;
  const sp = await searchParams;
  const cat = await getLiveCategoryBySlug(slug);
  const sub = cat?.subTypes?.find((s) => s.slug === type);
  if (!cat || !sub) return { title: 'Sub-Category Not Found — TurbineSpare' };
  const page = Math.max(1, Number(sp.page || '1') || 1);
  const canonical =
    page > 1
      ? `/categories/${encodeURIComponent(cat.slug)}/${encodeURIComponent(sub.slug)}?page=${page}`
      : `/categories/${encodeURIComponent(cat.slug)}/${encodeURIComponent(sub.slug)}`;
  return {
    title: `${sub.label} — ${cat.name} | TurbineSpare`,
    description: sub.description,
    alternates: { canonical },
  };
}

export default async function CategoryTypePage({
  params,
  searchParams,
}: CategoryTypePageProps) {
  const { slug, type } = await params;
  const sp = await searchParams;
  const cat = await getLiveCategoryBySlug(slug);
  const sub = cat?.subTypes?.find((s) => s.slug === type);
  if (!cat || !sub) notFound();

  const page = Math.max(1, Number(sp.page || '1') || 1);
  const data = await queryLiveCatalogProducts({
    categories: [cat.name],
    typeKeywords: sub.keywords,
    page,
    limit: 50,
  });

  const itemList = createItemListSchema(
    `${sub.label} catalogue references`,
    data.items.map((item) => ({ name: `${item.oem} ${item.part} — ${item.title}`, path: `/products/${item.slug}`, description: item.description }))
  );

  return (
    <div className="py-6 pb-16">
      <StructuredData data={[createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Categories', path: '/categories' }, { name: cat.name, path: `/categories/${cat.slug}` }, { name: sub.label, path: `/categories/${cat.slug}/${sub.slug}` }]), itemList]} />
      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <Link href="/categories" className="inline-flex items-center gap-1 font-semibold hover:text-primary">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Categories</span>
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/categories/${cat.slug}`} className="hover:text-primary font-semibold">
            {cat.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-primary">{sub.label}</span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-col gap-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="font-mono text-xs font-semibold text-accent  tracking-normal">
                {cat.name}
              </div>
              <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">{sub.label}</h1>
              <p className="text-sm text-muted mt-1.5 leading-relaxed">{sub.description}</p>
              <QuickAnswer>
                This {sub.label} directory narrows the {cat.name} catalogue using component-related search terms. Compare the exact OEM number and equipment documentation, then submit an RFQ for application and supply confirmation.
              </QuickAnswer>
            </div>
            <RfqTrigger className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap">
              Request BOM quote <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </RfqTrigger>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border">
            <Link
              href={`/categories/${cat.slug}`}
              className="px-3.5 py-1.5 rounded-lg bg-background border border-border hover:border-primary text-primary text-xs font-semibold"
            >
              All {cat.short}
            </Link>
            {cat.subTypes?.map((item) => (
              <Link
                key={item.slug}
                href={`/categories/${cat.slug}/${item.slug}`}
                className={
                  item.slug === sub.slug
                    ? 'px-3.5 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold'
                    : 'px-3.5 py-1.5 rounded-lg bg-background border border-border hover:border-primary text-primary text-xs font-semibold'
                }
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {data.items.length === 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-10 text-center flex flex-col items-center gap-3">
            <div className="text-base font-semibold text-primary">
              Custom sourcing available for {sub.label}
            </div>
            <Link
              href={`/categories/${cat.slug}`}
              className="text-xs font-semibold text-accent hover:underline"
            >
              View all {cat.name} parts →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.items.map((item) => (
              <ProductCard key={item.id} part={item} compact />
            ))}
          </div>
        )}

        <PaginationLinks page={data.page} totalPages={data.totalPages} totalItems={data.total} pageSize={50} baseHref={`/categories/${cat.slug}/${sub.slug}`} itemLabel={`${sub.label} parts`} />
        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />

        <FaqSection questions={FAQS.categorySubtype} variables={{ 'sub.label': sub.label, 'sub.description': sub.description }} />
      </div>
    </div>
  );
}
