import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '@/lib/catalog/product-content';
import { SITE_CONFIG } from '@/config/site';
import PAGE_CONTENT from '@/data/page-content.json';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';

import FAQS from '@/data/faqs.json';
export const metadata: Metadata = {
  title: 'About TurbineSpare | B2B Industrial Spare Parts Supplier',
  description:
    'TurbineSpare is a Doral, Florida-based B2B supplier of gas turbine and industrial spare parts, supporting technical cross-checking, documentation review, and export coordination.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="py-6 pb-16">
      <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])} />
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-8">
        {/* Who We Are */}
        <div className="bg-surface border border-border rounded-xl p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Who We Are
            </span>
            <h1 className="text-2xl lg:text-4xl font-semibold text-primary leading-[1.4] text-balance">
              Engineering-Led Procurement for Critical Infrastructure
            </h1>
            <QuickAnswer>
              TurbineSpare is an independent B2B supplier of gas turbine and industrial spare parts headquartered in Doral, Florida, USA. It supports power generation, oil and gas, petrochemical, and MRO procurement teams with catalogue references, part-number cross-checking, supply-condition clarification, documentation review, and export coordination.
            </QuickAnswer>
            <p className="text-sm text-muted leading-relaxed">
              <strong>{SITE_CONFIG.brandName}</strong> is an international B2B industrial and gas
              turbine spare-parts supplier headquartered in Doral, Florida, USA. We support power
              generation plants, oil &amp; gas operators, petrochemical facilities, and MRO
              engineering teams across {SITE_CONFIG.countriesServed} countries with catalogue references and procurement coordination for critical rotating and control assets.
            </p>
            <p className="text-sm text-muted leading-relaxed">
              From hot gas path blades, combustion liners, and fuel nozzles to Bently Nevada
              3300/3500 vibration racks, GE Speedtronic control boards, Woodward governors, and
              precision valves, buyers can include the part number, equipment frame, drawing revision, and requested supply
              condition so the requirement can be reviewed before quotation.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-semibold text-primary">
              <span>Power Generation</span>
              <span className="text-muted" aria-hidden="true">
                ·
              </span>
              <span>Oil &amp; Gas</span>
              <span className="text-muted" aria-hidden="true">
                ·
              </span>
              <span>Petrochemical &amp; Refining</span>
              <span className="text-muted" aria-hidden="true">
                ·
              </span>
              <span>Captive Power &amp; MROs</span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-background border border-border rounded-2xl p-4 flex flex-col gap-3">
            <ResilientImage
              src={IMAGES.turbineBlades}
              alt="Precision gas turbine blades and rotor assembly"
              className="w-full h-52 object-cover rounded-xl"
            />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-surface border border-border rounded-xl p-3">
                <div className="font-mono text-[11px] font-semibold text-accent">Supply scope</div>
                <div className="font-semibold text-primary mt-1">Condition confirmed by quote</div>
              </div>
              <div className="bg-surface border border-border rounded-xl p-3">
                <div className="font-mono text-[11px] font-semibold text-accent">Dispatch</div>
                <div className="font-semibold text-primary mt-1">Timing confirmed by quote</div>
              </div>
            </div>
          </div>
        </div>

        {/* Mission and Operating Principles */}
        <section className="rounded-xl border border-border bg-surface p-6 shadow-sm lg:p-8" aria-labelledby="mission-heading">
          <div className="max-w-3xl">
            <span className="font-mono text-xs font-semibold  tracking-normal text-accent">
              Our Mission
            </span>
            <h2 id="mission-heading" className="mt-1 text-2xl font-semibold text-primary lg:text-3xl">
              Make Critical-Spare Procurement More Precise and Accountable
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Our role is to help maintenance and procurement teams move from an equipment need to a
              clearly specified quotation. That starts with the part identifier and operating context,
              continues through a review of condition and documentation requirements, and finishes with
              agreed commercial and export details before dispatch.
            </p>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PAGE_CONTENT.about.principles.map((principle, index) => (
              <article key={principle.title} className="rounded-2xl border border-border bg-background p-4">
                <div className="font-mono text-[11px] font-semibold text-accent">0{index + 1} · Principle</div>
                <h3 className="mt-1.5 text-sm font-semibold text-primary">{principle.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">{principle.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Why Operators Choose Us? */}
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
                Procurement Approach
              </span>
              <h2 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
                How We Support Buyers
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-primary"
            >
              <span>Explore Engineering &amp; AOG Services</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PAGE_CONTENT.about.supportAreas.map((area) => (
              <article key={area.code} className="bg-surface border border-border rounded-2xl p-6 card-hover">
                <div className="font-mono text-xs font-semibold text-accent">{area.code}</div>
                <h3 className="text-sm font-semibold text-primary mt-1.5">{area.title}</h3>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">{area.description}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Quality & Export */}
        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs shadow-sm">
          <div className="border-b md:border-b-0 md:border-r border-border pb-5 md:pb-0 md:pr-6">
            <div className="font-mono text-[11px] font-semibold text-accent ">
              Quality Assurance Standards
            </div>
            <h3 className="font-semibold text-primary text-base mt-1">
              Inspection &amp; Documentation Requirements
            </h3>
            <p className="text-muted mt-2 leading-relaxed">
              Part identification, condition checks, protective packing, Certificates of Conformance,
              and serial traceability can be specified in the RFQ. The available inspection and
              documentation scope is confirmed for each quoted item.
            </p>
          </div>
          <div>
            <div className="font-mono text-[11px] font-semibold text-accent ">
              Export &amp; Logistics Desk
            </div>
            <h3 className="font-semibold text-primary text-base mt-1">
              Incoterms, Customs &amp; Freight
            </h3>
            <p className="text-muted mt-2 leading-relaxed">
              From the configured Doral, Florida office, export requirements can be reviewed with the buyer.
              The destination, requested Incoterm, HS classification, packing, and transport terms
              are confirmed for the specific quotation.
            </p>
          </div>
        </div>

        <FaqSection
          questions={FAQS.about} variables={{ 'SITE_CONFIG.shortAddress': SITE_CONFIG.shortAddress }}
        />

        {/* Policies */}
        <div
          id="policies"
          className="bg-surface border border-border rounded-xl p-6 lg:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs shadow-sm"
        >
          <Link href="/disclaimer" className="group block">
            <h3 className="font-semibold text-primary text-sm group-hover:text-accent transition-colors">
              Disclaimer Policy →
            </h3>
            <p className="text-muted mt-1.5 leading-relaxed">
              Manufacturer names, part numbers, and equipment models are used for identification and
              compatibility reference only.
            </p>
          </Link>
          <Link href="/privacy" className="group block">
            <h3 className="font-semibold text-primary text-sm group-hover:text-accent transition-colors">
              Privacy Policy →
            </h3>
            <p className="text-muted mt-1.5 leading-relaxed">
              Enquiry contact details and part specifications are kept confidential and used solely
              to respond to your procurement request.
            </p>
          </Link>
          <Link href="/terms" className="group block">
            <h3 className="font-semibold text-primary text-sm group-hover:text-accent transition-colors">
              Terms &amp; Conditions →
            </h3>
            <p className="text-muted mt-1.5 leading-relaxed">
              Quotations, lead times, warranty coverage, and Incoterms are governed by formal
              commercial proforma terms.
            </p>
          </Link>
        </div>

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
      </div>
    </div>
  );
}
