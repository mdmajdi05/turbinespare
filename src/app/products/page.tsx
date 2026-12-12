import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { getCatalogMeta, queryCatalogProducts } from '@/lib/catalog/store';
import { ProductsCatalogClient } from '@/components/catalog/ProductsCatalogClient';
import { FaqSection } from '@/components/seo/FaqSection';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { StructuredData } from '@/components/seo/StructuredData';
import {
  createBreadcrumbSchema,
  createItemListSchema,
  getCanonicalSiteUrl,
} from '@/lib/seo/schema';

import FAQS from '@/data/faqs.json';

// This page reads searchParams, so Next renders it per request automatically.

const OG_IMAGE = '/images/turbinespare-logo-mark.png';
const BASE_TITLE = 'Gas Turbine & Industrial Spare Parts Catalogue';

type SearchParams = {
  q?: string;
  cat?: string;
  oem?: string;
  page?: string;
};

interface ProductsPageProps {
  searchParams: Promise<SearchParams>;
}

function resolveFilters(params: SearchParams, meta: ReturnType<typeof getCatalogMeta>) {
  const q = (params.q || '').trim();
  const rawCat = (params.cat || '').trim();
  const rawOem = (params.oem || '').trim();

  const parsedPage = Math.floor(Number(params.page || '1'));
  const page = Number.isFinite(parsedPage) ? Math.min(Math.max(1, parsedPage), 10000) : 1;

  const matchedCat = rawCat
    ? meta.categories.find(
      (c) =>
        c.name.toLowerCase() === rawCat.toLowerCase() ||
        c.short.toLowerCase() === rawCat.toLowerCase() ||
        c.slug.toLowerCase() === rawCat.toLowerCase(),
    )
    : undefined;

  const matchedOem = rawOem
    ? meta.brands.find(
      (b) =>
        b.name.toLowerCase() === rawOem.toLowerCase() ||
        b.slug.toLowerCase() === rawOem.toLowerCase(),
    )
    : undefined;

  return { q, rawCat, rawOem, page, matchedCat, matchedOem };
}

export async function generateMetadata({ searchParams }: ProductsPageProps): Promise<Metadata> {
  const meta = getCatalogMeta();
  const { q, rawCat, rawOem, page, matchedCat, matchedOem } = resolveFilters(
    await searchParams,
    meta,
  );

  // Count comes from the catalogue itself, so it never drifts out of date.
  const countLabel = `${Math.floor(meta.totalProducts / 1000)}k+`;
  const title = page > 1 ? `${BASE_TITLE} — Page ${page}` : BASE_TITLE;
  const description = `Search ${countLabel} gas turbine and industrial spare-part records by OEM part number, manufacturer or category. Browse reference details and request a quotation.`;

  // Indexing rules:
  // - search queries, junk filters and category+brand combos: noindex (endless URL variations)
  // - a single category or brand filter: canonical to its dedicated hub page
  // - plain listing and its pagination: self-canonical
  const noindex =
    Boolean(q) ||
    Boolean(rawCat && !matchedCat) ||
    Boolean(rawOem && !matchedOem) ||
    Boolean(matchedCat && matchedOem);

  let canonical: string | undefined;
  if (!noindex) {
    if (matchedCat) canonical = `/categories/${encodeURIComponent(matchedCat.slug)}`;
    else if (matchedOem) canonical = `/brands/${encodeURIComponent(matchedOem.slug)}`;
    else canonical = page > 1 ? `/products?page=${page}` : '/products';
  }

  return {
    title,
    description,
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    ...(canonical ? { alternates: { canonical } } : {}),
    // openGraph/twitter replace the layout's values entirely, so shared fields are repeated.
    openGraph: {
      title,
      description,
      type: 'website',
      url: canonical ?? '/products',
      siteName: 'TurbineSpare',
      locale: 'en_IN',
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'TurbineSpare spare parts catalogue' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const meta = getCatalogMeta();
  const siteUrl = getCanonicalSiteUrl();

  const { q: initialQuery, page, matchedCat, matchedOem } = resolveFilters(params, meta);

  const initialCategories = matchedCat ? [matchedCat.name] : [];
  const initialBrands = matchedOem ? [matchedOem.name] : [];

  const initialData = queryCatalogProducts({
    q: initialQuery,
    categories: initialCategories,
    brands: initialBrands,
    page,
    limit: 50,
  });

  // A page number past the end of the results should be a real 404, not an empty page.
  if (page > 1 && initialData.items.length === 0) {
    notFound();
  }

  const itemList = createItemListSchema(
    page > 1
      ? `TurbineSpare industrial spare parts catalogue results (page ${page})`
      : 'TurbineSpare industrial spare parts catalogue results',
    initialData.items.map((item) => ({
      name: `${item.oem} ${item.part} — ${item.title}`,
      path: `/products/${encodeURIComponent(item.slug)}`,
      description: item.description,
    })),
  );

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteUrl}/products#webpage`,
    url: `${siteUrl}/products`,
    name: BASE_TITLE,
    description:
      'Searchable B2B catalogue of gas turbine and industrial spare-part records, organised by OEM part number, manufacturer and category.',
    inLanguage: 'en',
    isPartOf: { '@id': `${siteUrl}/#website` },
    publisher: { '@id': `${siteUrl}/#organization` },
  };

  const totalLabel = meta.totalProducts.toLocaleString('en-US');

  return (
    <>
      <StructuredData
        data={[
          createBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products' },
          ]),
          collectionJsonLd,
          itemList,
        ]}
      />
      <ProductsCatalogClient
        categories={meta.categories}
        brands={meta.brands}
        initialQuery={initialQuery}
        initialCategories={initialCategories}
        initialBrands={initialBrands}
        initialData={initialData}
      />
      <div className="mx-auto w-full max-w-[1320px] px-6 pb-10 flex flex-col gap-8">
        <QuickAnswer>
          The TurbineSpare catalogue lists {totalLabel} gas turbine and industrial spare-part records from {meta.brands.length} OEM manufacturers across {meta.categories.length} product categories. Search by OEM part number, manufacturer, or category, then request a quotation. Prices, availability, lead times, and equipment compatibility are confirmed through the RFQ, not shown in the catalogue.
        </QuickAnswer>
        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
        <FaqSection questions={FAQS.products} />
      </div>
    </>
  );
}