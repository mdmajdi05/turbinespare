import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG } from '@/config/site';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';

export const metadata: Metadata = {
  title: 'Terms & Conditions — TurbineSpare',
  description:
    'Commercial quotation, inspection, Incoterms, export compliance, and warranty terms for TurbineSpare B2B supplies.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <div className="py-8 pb-16">
      <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Terms & Conditions', path: '/terms' }])} />
      <div className="max-w-[920px] mx-auto px-6">
        <div className="bg-surface border border-border rounded-xl p-8 lg:p-10 shadow-sm flex flex-col gap-6">
          <div className="border-b border-border pb-4">
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Commercial Supply Terms
            </span>
            <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
              Terms &amp; Conditions
            </h1>
          </div>

          <div className="flex flex-col gap-4 text-sm text-foreground leading-relaxed">
            <h2 className="text-base font-semibold text-primary">1. Quotations &amp; Validity</h2>
            <p>
              All prices, lead times, and supply conditions quoted by{' '}
              <strong>{SITE_CONFIG.brandName}</strong> are subject to prior sale unless confirmed
              within the validity window specified on the formal commercial quotation or proforma
              invoice.
            </p>
            <h2 className="text-base font-semibold text-primary pt-2">
              2. Technical Verification &amp; Condition
            </h2>
            <p>
              Buyers must confirm part numbers, drawing revisions, and application suitability on
              receipt of quotation. Condition designations (New OEM, Equivalent, Serviceable) and
              included Certificates of Conformance (CoC) are stated per line item prior to dispatch.
            </p>
            <h2 className="text-base font-semibold text-primary pt-2">3. Incoterms &amp; Export Dispatch</h2>
            <p>
              The shipment origin, route, applicable Incoterm, export-document scope, and customs
              classification are confirmed in the commercial quotation or order documents for the
              specific item and destination. Buyers should review those terms before authorising an order.
            </p>
            <h2 className="text-base font-semibold text-primary pt-2">4. Claims &amp; Governing Office</h2>
            <p>
              Any transit discrepancy should be reported in writing with supporting photographs and
              shipment references, within the reporting period stated in the applicable commercial
              documents. Commercial headquarters: {SITE_CONFIG.address}.
            </p>
          </div>

          <div className="pt-4 border-t border-border flex flex-wrap gap-4 text-xs font-semibold">
            <Link href="/disclaimer" className="text-accent hover:text-primary">
              Disclaimer Policy →
            </Link>
            <Link href="/privacy" className="text-accent hover:text-primary">
              Privacy Policy →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
