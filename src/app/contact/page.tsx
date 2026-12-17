import type { Metadata } from 'next';
import { ContactFormClient } from '@/components/sections/ContactFormClient';
import { sanitizeSearchText } from '@/lib/security/sanitize';
import { SITE_CONFIG } from '@/config/site';
import { FaqSection } from '@/components/seo/FaqSection';
import { HowToGuide } from '@/components/seo/HowToGuide';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';

import FAQS from '@/data/faqs.json';
import PAGE_CONTENT from '@/data/page-content.json';
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact TurbineSpare | Industrial Spare Parts RFQ',
  description:
    'Contact TurbineSpare by email, phone, or RFQ form for gas turbine and industrial spare-part enquiries. Include OEM references, equipment details, quantity, and destination.',
  alternates: { canonical: '/contact' },
};

interface ContactPageProps {
  searchParams: Promise<{
    part?: string;
    oem?: string;
  }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = await searchParams;
  return (
    <>
    <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])} />
    <ContactFormClient
      initialPart={sanitizeSearchText(params.part, 120) || undefined}
      initialOem={sanitizeSearchText(params.oem, 80) || undefined}
    />
    <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-6 pb-12">
      <HowToGuide
        title="How to request an industrial spare-parts quotation"
        description="Prepare the equipment and delivery information, complete the enquiry form, then send the prefilled email draft."
        steps={PAGE_CONTENT.contact.rfqSteps}
      />
      <FaqSection questions={FAQS.contact} variables={{ 'SITE_CONFIG.salesEmail': SITE_CONFIG.salesEmail, 'SITE_CONFIG.contactEmail': SITE_CONFIG.contactEmail }} />
    </div>
    </>
  );
}
