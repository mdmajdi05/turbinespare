import type { Metadata } from 'next';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { getCatalogMeta, queryCatalogProducts } from '@/lib/catalog/store';
import { BrandsDirectoryClient } from '@/components/catalog/BrandsDirectoryClient';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema, createItemListSchema } from '@/lib/seo/schema';

import FAQS from '@/data/faqs.json';
export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  const { brands } = getCatalogMeta();
  return {
    title: 'OEM Brands & Manufacturer Spare Parts Directory | TurbineSpare',
    description: `Browse ${brands.length} OEM manufacturer directory entries, their indexed part references, associated industrial categories, and dedicated brand catalogue pages.`,
    alternates: { canonical: '/brands' },
  };
}

export default function BrandsPage() {
  const { brands, groups } = getCatalogMeta();
  const initialParts = queryCatalogProducts({ page: 1, limit: 50 });
  const brandList = createItemListSchema(
    'TurbineSpare OEM manufacturer directory',
    brands.map((brand) => ({ name: brand.name, path: `/brands/${brand.slug}`, description: brand.description }))
  );

  return (
    <>
      <StructuredData data={[createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Brands', path: '/brands' }]), brandList]} />
      <BrandsDirectoryClient brands={brands} groups={groups} initialParts={initialParts} />
      <div className="mx-auto w-full max-w-[1320px] px-6 pb-10">
        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
        <FaqSection questions={FAQS.brands} variables={{ 'brands.length': brands.length }} />
      </div>
    </>
  );
}
