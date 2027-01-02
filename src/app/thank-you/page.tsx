import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { buildDirectGmailUrl } from '@/components/rfq/rfqEmailHelpers';
import { sanitizeSearchText } from '@/lib/security/sanitize';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'RFQ Email Draft Prepared — TurbineSpare',
  description:
    'Your RFQ email draft is ready. Send the prepared message to deliver your enquiry to the TurbineSpare sales desk.',
  robots: { index: false, follow: false },
};

interface ThankYouPageProps {
  searchParams: Promise<{
    ref?: string;
    name?: string;
    subject?: string;
  }>;
}

export default async function ThankYouPage({ searchParams }: ThankYouPageProps) {
  const params = await searchParams;
  const refId = sanitizeSearchText(params.ref, 40) || 'RFQ-DRAFT';
  const contactName = sanitizeSearchText(params.name, 100) || 'Engineering Partner';
  const subject = sanitizeSearchText(params.subject, 160) || 'Industrial Spare Parts Enquiry';

  return (
    <div className="py-10 pb-16">
      <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }, { name: 'RFQ Email Draft Prepared', path: '/thank-you' }])} />
      <div className="max-w-[780px] mx-auto px-6 flex flex-col gap-6">
        <div className="bg-surface border border-border rounded-xl p-8 lg:p-10 shadow-sm flex flex-col gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-success-background border border-success-border flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6 text-success" aria-hidden="true" />
            </div>
            <div>
              <div className="font-mono text-xs font-semibold text-accent  tracking-normal">
                Draft Reference · <span className="tabular-nums">{refId}</span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
                Email draft opened
              </h1>
              <p className="text-sm text-muted mt-1.5 leading-relaxed">
                Thank you, <strong>{contactName}</strong>. The form has prepared a prefilled email draft for your enquiry about{' '}
                <strong>{subject}</strong>. Please send that email to deliver your request to our sales desk.
              </p>
            </div>
          </div>

          <div className="bg-background border border-border rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <div className="font-mono font-semibold text-muted  text-[10px]">
                Reference ID
              </div>
              <div className="font-mono font-semibold text-primary mt-1 tabular-nums">{refId}</div>
            </div>
            <div>
              <div className="font-mono font-semibold text-muted  text-[10px]">
                Next Step
              </div>
              <div className="font-semibold text-primary mt-1">Send the prepared email</div>
            </div>
            <div>
              <div className="font-mono font-semibold text-muted  text-[10px]">
                Direct Sales Desk
              </div>
              <div className="font-semibold text-primary mt-1">{SITE_CONFIG.salesEmail}</div>
            </div>
          </div>

          <div className="flex flex-col gap-2 text-xs text-foreground">
            <div className="font-semibold text-primary text-sm">What Happens Next</div>
            <ol className="list-decimal pl-5 flex flex-col gap-1.5 leading-relaxed">
              <li>
                After your email is sent, our application engineers can cross-check OEM part numbers,
                drawing revisions, and turbine frame compatibility.
              </li>
              <li>
                We can then confirm the requested supply condition (OEM, equivalent, or serviceable),
                Certificate of Conformance availability, and applicable dispatch lead time.
              </li>
              <li>
                For urgent outage / AOG breakdowns, quote reference{' '}
                <strong className="font-mono">{refId}</strong> directly via{' '}
                <a href={SITE_CONFIG.phoneHref} className="text-accent font-semibold hover:underline">
                  {SITE_CONFIG.phone}
                </a>
                .
              </li>
            </ol>
          </div>

          <p className="text-xs leading-relaxed text-muted">
            Didn’t see an email draft open?{' '}
            <a
              href={buildDirectGmailUrl(SITE_CONFIG.salesEmail, `RFQ ${refId} — ${subject}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent underline underline-offset-2"
            >
              Email the sales desk
            </a>{' '}
            and include reference <span className="font-mono font-semibold">{refId}</span>.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors"
            >
              <span>Continue Browsing Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/part-numbers"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-background border border-border hover:border-primary text-primary text-xs font-semibold transition-colors"
            >
              <span>Open Part Number Index</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-muted hover:text-primary"
            >
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
