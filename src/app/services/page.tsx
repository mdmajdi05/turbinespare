import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { SERVICE_OFFERINGS } from '@/lib/catalog/product-content';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { SITE_CONFIG } from '@/config/site';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';

import FAQS from '@/data/faqs.json';
export const metadata: Metadata = {
  title: 'Industrial Spare Parts Sourcing & Procurement Services | TurbineSpare',
  description:
    'Explore TurbineSpare services for multi-OEM spare-part sourcing, technical part-number cross-referencing, legacy controls, overhaul coordination, and export documentation.',
  alternates: { canonical: '/services' },
};

export default function ServicesPage() {
  return (
    <div className="py-6 pb-16">
      <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }])} />
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-8">
        {/* Hero */}
        <section className="bg-primary text-white rounded-xl p-8 lg:p-10 shadow-sm relative overflow-hidden">
          <div className="max-w-3xl flex flex-col gap-4">
            <span className="font-mono text-xs font-semibold text-accent-contrast  tracking-normal">
              Procurement &amp; MRO Support
            </span>
            <h1 className="text-2xl lg:text-4xl font-semibold leading-[1.4] text-balance">
              Multi-OEM Sourcing, Technical Cross-Check &amp; Global Export Execution
            </h1>
            <p className="text-sm text-muted-inverse leading-relaxed">
              From single-line spare-part enquiries to multi-line turnaround bills of materials,
              TurbineSpare supports B2B procurement teams in power generation, oil &amp; gas, and
              petrochemical operations. Scope and delivery terms are confirmed by quotation.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <RfqTrigger className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover">
                Submit engineering RFQ <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </RfqTrigger>
              <Link
                href="/part-numbers"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-surface/10 hover:bg-surface/20 text-white text-xs font-semibold transition-colors"
              >
                <span>Lookup Part Number Index</span>
              </Link>
            </div>
          </div>
        </section>

        <QuickAnswer label="TL;DR">
          TurbineSpare provides B2B procurement support for gas turbine and industrial spare parts. Listed services include multi-OEM sourcing, urgent and planned RFQ coordination, technical part-number cross-referencing, obsolescence support, repair and overhaul coordination, and pre-dispatch inspection and export documentation. Scope, condition, records, and delivery terms are confirmed for each quotation.
        </QuickAnswer>

        {/* 4 Core Service Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICE_OFFERINGS.map((service) => (
            <div
              key={service.id}
              className="bg-surface border border-border rounded-xl p-7 flex flex-col justify-between gap-5 card-hover shadow-sm"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-accent ">
                    SERVICE {service.step}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-primary">
                    <ShieldCheck className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                    <span>{service.slaNote}</span>
                  </span>
                </div>
                <h2 className="text-xl font-semibold text-primary leading-[1.4]">{service.title}</h2>
                <p className="text-xs font-semibold text-accent">{service.subtitle}</p>
                <p className="text-sm text-muted leading-relaxed">{service.description}</p>

                <ul className="flex flex-col gap-2 pt-2 border-t border-border">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-foreground">
                      <CheckCircle2
                        className="w-4 h-4 text-accent shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <RfqTrigger prefill={{ productName: service.title }} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-accent">
                  Request this service <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </RfqTrigger>
              </div>
            </div>
          ))}
        </section>

        <FaqSection
          questions={FAQS.services}
        />

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
      </div>
    </div>
  );
}
