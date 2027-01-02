import type { Metadata } from 'next';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  getLiveBrandBySlug,
  getLiveCatalogMeta,
  queryLiveCatalogProducts,
} from '@/lib/catalog/remote-store';
import { BRAND_HIGHLIGHTS } from '@/lib/catalog/brand-content';
import { ProductCard } from '@/components/catalog/ProductCard';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema, createItemListSchema } from '@/lib/seo/schema';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { PaginationLinks } from '@/components/ui/PaginationLinks';

import FAQS from '@/data/faqs.json';
export const dynamic = 'force-dynamic';

interface BrandDetailPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params, searchParams }: BrandDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const brand = await getLiveBrandBySlug(slug);
  if (!brand) return { title: 'OEM Brand Not Found — TurbineSpare' };
  const page = Math.max(1, Number(sp.page || '1') || 1);
  const canonical = page > 1 ? `/brands/${encodeURIComponent(brand.slug)}?page=${page}` : `/brands/${encodeURIComponent(brand.slug)}`;
  return {
    title: `${brand.name} Spare Parts (${brand.count.toLocaleString()} SKUs) — TurbineSpare`,
    description: brand.description,
    alternates: { canonical },
  };
}

export default async function BrandDetailPage({ params, searchParams }: BrandDetailPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const brand = await getLiveBrandBySlug(slug);
  if (!brand) notFound();

  const page = Math.max(1, Number(sp.page || '1') || 1);
  const [data, { categories }] = await Promise.all([
    queryLiveCatalogProducts({
      brands: [brand.slug],
      page,
      limit: 50,
    }),
    getLiveCatalogMeta(),
  ]);

  const highlight = BRAND_HIGHLIGHTS[brand.name];

  const itemList = createItemListSchema(
    `${brand.name} spare part catalogue records`,
    data.items.map((item) => ({ name: `${item.oem} ${item.part} — ${item.title}`, path: `/products/${item.slug}`, description: item.description }))
  );

  return (
    <div className="py-6 pb-16">
      <StructuredData data={[createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Brands', path: '/brands' }, { name: brand.name, path: `/brands/${brand.slug}` }]), itemList]} />
      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-8">
        <div className="flex items-center gap-2 text-xs text-muted">
          <Link href="/brands" className="inline-flex items-center gap-1 font-semibold hover:text-primary">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>OEM Brands</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-primary">{brand.name}</span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-col gap-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="font-mono text-xs font-semibold text-accent  tracking-normal">
                {brand.group}
              </div>
              <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
                {brand.name} Spare Parts
              </h1>
              <p className="text-sm text-muted mt-1.5 leading-relaxed">{brand.description}</p>
              <QuickAnswer>
                The TurbineSpare {brand.name} manufacturer hub lists indexed part references in its catalogue data. Browse the displayed part numbers and category links, then submit the exact OEM reference and equipment context to confirm the requested item and supply terms.
              </QuickAnswer>
            </div>
            <RfqTrigger className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap">
              Request {brand.name} RFQ <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </RfqTrigger>
          </div>

          {highlight && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-border">
              {highlight.systems.map((sys) => (
                <div key={sys} className="bg-background border border-border rounded-xl px-4 py-3 text-xs font-semibold text-primary">
                  {sys}
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <span className="font-mono text-[11px] font-semibold text-muted  mr-1">
              Categories Supplied:
            </span>
            {brand.categories.map((catName) => {
              const catObj = categories.find((c) => c.name === catName);
              return (
                <Link
                  key={catName}
                  href={
                    catObj
                      ? `/categories/${catObj.slug}`
                      : `/products?oem=${encodeURIComponent(brand.name)}`
                  }
                  className="font-semibold text-accent hover:underline"
                >
                  {catName}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {data.items.map((item) => (
            <ProductCard key={item.id} part={item} compact />
          ))}
        </div>

        <PaginationLinks page={data.page} totalPages={data.totalPages} totalItems={data.total} pageSize={50} baseHref={`/brands/${brand.slug}`} itemLabel={`${brand.name} parts`} />

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />

        <FaqSection questions={FAQS.brandDetail} variables={{ 'brand.name': brand.name }} />

      </div>
    </div>
  );
}
