import type { Metadata } from 'next';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { getCatalogMeta, queryCatalogProducts } from '@/lib/catalog/store';
import { ProductsCatalogClient } from '@/components/catalog/ProductsCatalogClient';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema, createItemListSchema } from '@/lib/seo/schema';

import FAQS from '@/data/faqs.json';
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Gas Turbine & Industrial Spare Parts Catalogue | TurbineSpare',
  description:
    'Search 53k+ indexed gas turbine and industrial spare-part records by OEM part number, manufacturer, or category. Browse reference details and request a quotation.',
};

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string;
    cat?: string;
    oem?: string;
    page?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const meta = getCatalogMeta();

  const initialQuery = (params.q || '').trim();
  const rawCat = (params.cat || '').trim();
  const rawOem = (params.oem || '').trim();
  const page = Math.max(1, Number(params.page || '1') || 1);

  const matchedCat = rawCat
    ? meta.categories.find(
        (c) =>
          c.name.toLowerCase() === rawCat.toLowerCase() ||
          c.short.toLowerCase() === rawCat.toLowerCase() ||
          c.slug.toLowerCase() === rawCat.toLowerCase()
      )
    : undefined;

  const matchedOem = rawOem
    ? meta.brands.find(
        (b) =>
          b.name.toLowerCase() === rawOem.toLowerCase() ||
          b.slug.toLowerCase() === rawOem.toLowerCase()
      )
    : undefined;

  const initialCategories = matchedCat ? [matchedCat.name] : [];
  const initialBrands = matchedOem ? [matchedOem.name] : [];

  const initialData = queryCatalogProducts({
    q: initialQuery,
    categories: initialCategories,
    brands: initialBrands,
    page,
    limit: 50,
  });

  const itemList = createItemListSchema(
    'TurbineSpare industrial spare parts catalogue results',
    initialData.items.map((item) => ({ name: `${item.oem} ${item.part} — ${item.title}`, path: `/products/${item.slug}`, description: item.description }))
  );

  return (
    <>
      <StructuredData data={[createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }]), itemList]} />
      <ProductsCatalogClient
      categories={meta.categories}
      brands={meta.brands}
      initialQuery={initialQuery}
      initialCategories={initialCategories}
      initialBrands={initialBrands}
      initialData={initialData}
      />
      <div className="mx-auto w-full max-w-[1320px] px-6 pb-10">
        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
        <FaqSection questions={FAQS.products} />
      </div>
    </>
  );
}
