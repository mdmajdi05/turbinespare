import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG } from '@/config/site';
import { buildDirectGmailUrl } from '@/components/rfq/rfqEmailHelpers';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';

export const metadata: Metadata = {
  title: 'Privacy Policy — TurbineSpare',
  description:
    'How TurbineSpare handles RFQ contact details, BOM files, and confidential plant equipment specifications.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="py-8 pb-16">
      <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Privacy Policy', path: '/privacy' }])} />
      <div className="max-w-[920px] mx-auto px-6">
        <div className="bg-surface border border-border rounded-xl p-8 lg:p-10 shadow-sm flex flex-col gap-6">
          <div className="border-b border-border pb-4">
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Confidentiality &amp; Data Handling
            </span>
            <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">Privacy Policy</h1>
          </div>

          <div className="flex flex-col gap-4 text-sm text-foreground leading-relaxed">
            <p>
              <strong>{SITE_CONFIG.brandName}</strong> respects the confidentiality of plant
              engineering teams, procurement departments, and industrial contractors submitting
              Requests for Quotation (RFQs).
            </p>
            <h2 className="text-base font-semibold text-primary pt-2">
              1. Information Submitted via RFQ Forms
            </h2>
            <p>
              Contact names, corporate email addresses, telephone numbers, part numbers, and
              equipment frame details submitted through our quotation forms are used exclusively to
              verify stock availability, prepare technical offers, and coordinate shipping
              logistics.
            </p>
            <h2 className="text-base font-semibold text-primary pt-2">
              2. Non-Disclosure of Commercial Enquiries
            </h2>
            <p>
              We do not sell, rent, or publicly disclose customer RFQ lists, outage schedules, or
              plant asset records. Information is shared only with vetted logistics or QA partners
              strictly when required to fulfill your shipment or export compliance paperwork.
            </p>
            <h2 className="text-base font-semibold text-primary pt-2">3. Privacy Enquiries</h2>
            <p>
              To request deletion or update of enquiry records, contact our support team at{' '}
              <a
                href={buildDirectGmailUrl(SITE_CONFIG.contactEmail)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent hover:underline"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          </div>

          <div className="pt-4 border-t border-border flex flex-wrap gap-4 text-xs font-semibold">
            <Link href="/disclaimer" className="text-accent hover:text-primary">
              Disclaimer Policy →
            </Link>
            <Link href="/terms" className="text-accent hover:text-primary">
              Terms &amp; Conditions →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
