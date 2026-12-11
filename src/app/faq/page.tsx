import type { Metadata } from 'next';
import FAQS from '@/data/faqs.json';
import { FaqSection } from '@/components/seo/FaqSection';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';

export const metadata: Metadata = {
  title: 'Industrial Spare Parts FAQs | TurbineSpare',
  description:
    'Find answers about TurbineSpare catalogue searches, OEM part references, RFQ email drafts, pricing confirmation, and equipment compatibility.',
  alternates: { canonical: '/faq' },
};

/** Answers common catalogue and procurement questions using the visible FAQ dataset. */
export default function FaqPage() {
  return (
    <div className="py-6 pb-16">
      <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Frequently Asked Questions', path: '/faq' }])} />
      <div className="mx-auto flex max-w-[1120px] flex-col gap-7 px-6">
        <header className="border-b border-border pb-6">
          <p className="text-sm font-medium text-accent">TurbineSpare · Procurement Support</p>
          <h1 className="mt-2 text-3xl font-semibold leading-[1.4] text-primary sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">
            Direct answers about catalogue references, manufacturer and part-number search, quotation requests, and checking component compatibility.
          </p>
          <QuickAnswer>
            TurbineSpare is a B2B catalogue and enquiry portal for gas-turbine and industrial spare parts. This FAQ explains how to search its catalogue, what a listing does and does not confirm, how its email-based RFQ works, and which equipment details help review a part requirement.
          </QuickAnswer>
        </header>
        <FaqSection
          questions={FAQS.faqPage}
          description="Answers about using the TurbineSpare catalogue and preparing a part-specific enquiry."
        />
        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
      </div>
    </div>
  );
}
