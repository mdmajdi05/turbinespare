import type { Metadata } from 'next';
import { getLiveCatalogMeta } from '@/lib/catalog/remote-store';
import { queryPartNumberDirectory } from '@/services/searchService';
import { PartNumbersClient } from '@/components/catalog/PartNumbersClient';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { HowToGuide } from '@/components/seo/HowToGuide';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';

import FAQS from '@/data/faqs.json';
import PAGE_CONTENT from '@/data/page-content.json';
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { totalBrands, brands } = await getLiveCatalogMeta();
  const brandCount = totalBrands ?? brands.length;
  return {
    title: 'OEM Spare Part Number Index A–Z | TurbineSpare',
    description: `Search OEM and industrial spare-part references across ${brandCount.toLocaleString()}+ manufacturers in an A–Z directory, with links to detailed catalogue records.`,
    alternates: { canonical: '/part-numbers' },
  };
}

interface PartNumbersPageProps {
  searchParams: Promise<{
    prefix?: string;
    brand?: string;
    q?: string;
    page?: string;
  }>;
}

export default async function PartNumbersPage({ searchParams }: PartNumbersPageProps) {
  const params = await searchParams;
  const meta = await getLiveCatalogMeta();
  const initialPrefix = (params.prefix || 'ALL').toUpperCase();
  const initialBrand = params.brand || '';
  const initialPage = Math.max(1, Number.parseInt(params.page || '1', 10) || 1);

  const initialData = queryPartNumberDirectory({
    prefix: initialPrefix,
    brand: initialBrand || undefined,
    q: params.q,
    page: initialPage,
    limit: 50,
  });

  return (
    <div className="py-6 pb-16">
      <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Part Number Index', path: '/part-numbers' }])} />
      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-6">
        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Alphanumeric Reference Directory
            </span>
            <h1 className="text-2xl lg:text-3xl font-semibold text-primary tracking-tight mt-1">
              Part Number Index (0–9, A–Z)
            </h1>
            <p className="text-sm text-muted mt-1 max-w-2xl">
              Direct lookup across OEM spare part numbers and{' '}
              {meta.brands.length} manufacturers. Click any part number to inspect specifications or raise an RFQ.
            </p>
          </div>
          <RfqTrigger className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover">
            Submit bulk BOM
          </RfqTrigger>
        </div>

        <QuickAnswer>
          The TurbineSpare Part Number Index is an A–Z directory for searching the catalogue by a known manufacturer reference. Use the letter index or search controls, optionally narrow by OEM, and open a matching record to inspect its title, manufacturer, category, and description before requesting a quotation.
        </QuickAnswer>

        <HowToGuide
          title="How to find a spare part by part number"
          description="Use the directory to locate a catalogue record, then verify the reference against your equipment documentation."
          steps={PAGE_CONTENT.partNumbers.lookupSteps}
        />

        <PartNumbersClient
          brands={meta.brands}
          initialPrefix={initialPrefix}
          initialBrand={initialBrand}
          initialQuery={params.q || ''}
          initialData={initialData}
        />

        <FaqSection questions={FAQS.partNumbers} />

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
      </div>
    </div>
  );
}
