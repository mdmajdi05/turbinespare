import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG } from '@/config/site';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';

export const metadata: Metadata = {
  title: 'Disclaimer Policy — TurbineSpare',
  description:
    'Trademark, OEM part number identification, and technical cross-reference disclaimer for TurbineSpare.',
  alternates: { canonical: '/disclaimer' },
};

export default function DisclaimerPage() {
  return (
    <div className="py-8 pb-16">
      <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Disclaimer', path: '/disclaimer' }])} />
      <div className="max-w-[920px] mx-auto px-6">
        <div className="bg-surface border border-border rounded-xl p-8 lg:p-10 shadow-sm flex flex-col gap-6">
          <div className="border-b border-border pb-4">
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Legal &amp; Identification Notice
            </span>
            <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
              Disclaimer Policy
            </h1>
          </div>

          <div className="flex flex-col gap-4 text-sm text-foreground leading-relaxed">
            <p>
              <strong>{SITE_CONFIG.brandName}</strong> is an independent global B2B industrial and
              gas turbine spare parts supplier. All OEM names, manufacturer trademarks, turbine
              frame designations (including GE Speedtronic, Frame 5/6/7/9, LM series, Siemens SGT,
              Alstom, Bently Nevada, Woodward, Swagelok, and others), and part numbers listed on
              this website are used strictly for technical identification, compatibility, and
              cross-reference purposes.
            </p>
            <p>
              {SITE_CONFIG.brandName} is not an authorized factory distributor for every
              manufacturer listed unless explicitly indicated on commercial quotation documentation.
              Parts may be offered in factory-new OEM, qualified OEM-equivalent, or inspected
              serviceable condition, each clearly specified prior to order acceptance.
            </p>
            <p>
              Catalog listings represent searchable reference records and are subject to technical
              revision confirmation, physical stock verification, and formal proforma invoice terms
              at the time of purchase order.
            </p>
          </div>

          <div className="pt-4 border-t border-border flex flex-wrap gap-4 text-xs font-semibold">
            <Link href="/privacy" className="text-accent hover:text-primary">
              Privacy Policy →
            </Link>
            <Link href="/terms" className="text-accent hover:text-primary">
              Terms &amp; Conditions →
            </Link>
            <Link href="/contact" className="text-primary hover:underline">
              Contact Sales Desk →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
