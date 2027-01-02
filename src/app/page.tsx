import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Globe, BadgeCheck, ClipboardCheck, Clock, PlaneTakeoff, Network, PackageCheck, ShieldCheck, Zap } from 'lucide-react';

import { getLiveCatalogMeta } from '@/lib/catalog/remote-store';
import type { CategoryMeta } from '@/types/catalog';
import { FEATURED_CATEGORY_NAMES, IMAGES, getCategoryShortTag } from '@/lib/catalog/product-content';
import { CategoryIconPanel } from '@/components/ui/CategoryIcon';
import { BLOG_POSTS } from '@/lib/blog/posts';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { SITE_CONFIG } from '@/config/site';
import { buildDirectGmailUrl } from '@/components/rfq/rfqEmailHelpers';
import PAGE_CONTENT from '@/data/page-content.json';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { GlobalSearchBar } from '@/components/catalog/GlobalSearchBar';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { HomeQuotationForm } from '@/components/home/HomeQuotationForm';
import { InstantQuoteSection } from '@/components/home/InstantQuoteSection';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';

import FAQS from '@/data/faqs.json';

const HOME_SUPPORT_ICONS = {
  'clipboard-check': ClipboardCheck,
  clock: Clock,
  'plane-takeoff': PlaneTakeoff,
  network: Network,
} as const;
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const { totalCategories, totalBrands, categories, brands } = await getLiveCatalogMeta();
  const displayCategoryCount = totalCategories ?? categories.length;
  const displayBrandCount = totalBrands ?? brands.length;

  const matchedFeatured = FEATURED_CATEGORY_NAMES
    .map((name) => categories.find((c) => c.name === name))
    .filter((c): c is CategoryMeta => Boolean(c));

  // Ensure categories always appear on the homepage even when live API category names differ.
  const featuredCategories =
    matchedFeatured.length >= 4
      ? matchedFeatured
      : [
          ...matchedFeatured,
          ...categories.filter((c) => !matchedFeatured.some((m) => m.slug === c.slug)),
        ].slice(0, 8);

  const featuredBrands = [...brands]
    .sort((a, b) => (b.count || 0) - (a.count || 0))
    .slice(0, 12);

  return (
    <div>
      <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }])} />
      {/* Hero Section */}
      <section className="py-6">
        <div className="max-w-[1320px] mx-auto px-6">
          <div className="bg-primary text-white rounded-xl p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm overflow-hidden">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <div className="inline-flex items-center gap-2 text-xs font-mono  tracking-normal text-accent-contrast">
                <span className="w-5 h-0.5 bg-accent" aria-hidden="true" />
                <span>Gas Turbine &amp; Industrial Spares</span>
              </div>
              <h1 className="text-3xl lg:text-5xl font-semibold tracking-tight leading-[1.4] text-balance">
                Gas turbine and industrial spare parts, identified by OEM reference
              </h1>
              <p className="text-sm lg:text-base text-muted-inverse leading-relaxed max-w-xl">
                <strong>TurbineSpare</strong> is a B2B sourcing catalogue for gas turbine and industrial spare parts. Search by OEM part number, manufacturer, category or platform, then prepare an RFQ with the required quantity and equipment details.
              </p>
              <div className="w-full max-w-xl pt-1">
                <GlobalSearchBar className="w-full [&_form]:min-h-12 [&_input]:text-sm [&_form]:bg-white [&_input]:text-primary" placeholder="Search an OEM part number, manufacturer or component" />
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <RfqTrigger className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap">
                  Request a quote
                </RfqTrigger>
                <Link
                  href="/products"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 bg-transparent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
                >
                  <span>Browse products</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-muted-inverse">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-accent-contrast shrink-0" aria-hidden="true" />
                  <span>Global Supply · 40+ Countries</span>
                </div>
                <div className="flex items-center gap-2">
                  <BadgeCheck className="w-4 h-4 text-accent-contrast shrink-0" aria-hidden="true" />
                  <span>Documentation requirements reviewed by RFQ</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-sm bg-secondary">
                <ResilientImage
                  src={IMAGES.turbineBlades}
                  alt="Gas turbine blades and rotor assembly"
                  className="w-full h-72 object-cover"
                />
                <div className="p-4 bg-secondary/95 border-t border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      Gas Turbine &amp; Industrial Components
                    </div>
                    <div className="text-xs text-muted-inverse mt-0.5">
                      OEM | OEM-Equivalent | Serviceable Support
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-6">
        <QuickAnswer>
          TurbineSpare is a Doral, Florida-based B2B sourcing partner for gas turbine and industrial spare parts, built for plant operators, maintenance engineers, and global procurement teams. Search our multi-OEM catalogue by part number, manufacturer, category, or turbine platform—or submit any model reference directly to receive fast verification on condition, availability, and export-ready lead times.
        </QuickAnswer>
      </div>

      {/* About TurbineSpare */}
      <section className="py-10">
        <div className="max-w-[1320px] mx-auto px-6">
          <div className="bg-surface border border-border rounded-xl p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
                About TurbineSpare
              </span>
              <h2 className="text-2xl lg:text-3xl font-semibold text-primary leading-[1.4] text-balance">
                Engineering-Led Spare Parts Supply for Critical Infrastructure
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                <strong>TurbineSpare</strong> operates as a dedicated B2B procurement and export
                partner for power generation plants, oil &amp; gas operators, petrochemical
                refineries, and MRO engineering teams worldwide.
              </p>
              <p className="text-sm text-muted leading-relaxed">
                For a part-specific RFQ, buyers can provide the OEM part number, drawing revision, and turbine
                frame. These references help clarify the requirement before a quotation is prepared.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-background border border-border rounded-2xl p-3.5">
                  <div className="font-mono text-xs font-semibold text-primary tabular-nums">40+</div>
                  <div className="text-xs font-semibold text-foreground mt-0.5">Countries Served</div>
                </div>
                <div className="bg-background border border-border rounded-2xl p-3.5">
                  <div className="font-mono text-xs font-semibold text-primary tabular-nums">
                    {displayCategoryCount.toLocaleString()}
                  </div>
                  <div className="text-xs font-semibold text-foreground mt-0.5">Product categories</div>
                </div>
                <div className="bg-background border border-border rounded-2xl p-3.5">
                  <div className="font-mono text-xs font-semibold text-primary tabular-nums">
                    {displayBrandCount.toLocaleString()}
                  </div>
                  <div className="text-xs font-semibold text-foreground mt-0.5">OEM brands indexed</div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="bg-background border border-border rounded-2xl p-3">
                <ResilientImage
                  src={IMAGES.bentlySensors}
                  alt="Precision vibration probes and instrumentation hardware"
                  className="w-full h-72 object-cover rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What We Supply */}
      <section className="py-10">
        <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
                Browse By Category
              </span>
              <h2 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">What We Supply</h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface border border-border hover:border-primary text-xs font-semibold text-primary transition-colors whitespace-nowrap"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredCategories.map((cat) => (
              <Link
                key={cat.name}
                href={`/categories/${encodeURIComponent(cat.slug)}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-lg text-left"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-cyan-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <CategoryIconPanel
                  category={cat.name || cat.slug}
                  badge={cat.count > 0 ? `${cat.count.toLocaleString()}` : getCategoryShortTag(cat.name)}
                  size="sm"
                />
                <div className="mt-4 flex flex-1 flex-col gap-2 px-0.5 w-full">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-primary leading-snug group-hover:text-accent transition-colors">
                      {cat.short}
                    </h3>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-background text-muted transition-colors group-hover:bg-accent group-hover:text-white">
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed flex-1 line-clamp-2">
                    {cat.description}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/70">
                    <span className="font-mono text-[10px] font-semibold text-primary">
                      {getCategoryShortTag(cat.name)}
                    </span>
                    <span className="text-xs font-semibold text-accent">Browse →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured OEM Brands */}
      {featuredBrands.length > 0 && (
        <section className="py-10">
          <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-xs font-semibold text-accent tracking-normal">
                  Browse By Manufacturer
                </span>
                <h2 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
                  OEM Brands We Supply
                </h2>
              </div>
              <Link
                href="/brands"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface border border-border hover:border-primary text-xs font-semibold text-primary transition-colors whitespace-nowrap"
              >
                <span>View All Brands</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {featuredBrands.map((brand) => {
                const words = brand.name.trim().split(/[\s\-&]+/).filter(Boolean);
                const monogram = words.length >= 2 ? `${words[0][0]}${words[1][0]}`.toUpperCase() : brand.name.slice(0, 2).toUpperCase();
                return (
                  <Link
                    key={brand.slug}
                    href={`/brands/${encodeURIComponent(brand.slug)}`}
                    className="group flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background font-mono text-[11px] font-semibold text-primary transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                          {monogram}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-primary truncate transition-colors group-hover:text-accent">
                            {brand.name}
                          </h3>
                          {brand.group && (
                            <p className="text-[11px] text-muted mt-0.5 truncate">{brand.group}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-border/70">
                      <span className="text-[11px] font-medium text-muted">OEM Manufacturer</span>
                      <span className="text-xs font-semibold text-accent inline-flex items-center gap-1">
                        Explore <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Why Operators Choose TurbineSpare & Quality */}
      <section className="py-10">
        <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
                Procurement Approach
              </span>
              <h2 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
                Procurement Coordination Areas
              </h2>
            </div>
            <Link
              href="/services"
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Engineering &amp; Sourcing Services</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PAGE_CONTENT.home.supportAreas.map((area) => {
              const Icon = HOME_SUPPORT_ICONS[area.iconId as keyof typeof HOME_SUPPORT_ICONS] || ClipboardCheck;
              return (
                <article key={area.title} className="bg-surface border border-border rounded-2xl p-6 card-hover">
                  <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-primary">{area.title}</h3>
                  <p className="text-xs text-muted mt-1.5 leading-relaxed">{area.description}</p>
                </article>
              );
            })}
          </div>

          <div className="bg-primary text-white rounded-xl p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm">
            <div className="lg:col-span-4">
              <ResilientImage
                src={IMAGES.rotarySeal}
                alt="Precision machined rotary shaft seal assembly"
                className="w-full h-48 object-cover rounded-2xl border border-white/15"
              />
            </div>
            <div className="lg:col-span-8 flex flex-col gap-3">
              <span className="font-mono text-xs font-semibold text-accent-contrast  tracking-normal">
                Quality
              </span>
              <h3 className="text-2xl font-semibold">Inspection, Documentation &amp; Export Requirements</h3>
              <p className="text-sm text-muted-inverse leading-relaxed">
                Inspection, serial traceability, Certificate of Conformance (CoC), and packing
                requirements can be specified in the RFQ. The available records and handling scope
                are confirmed for the quoted item before shipment arrangements are finalized.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs font-mono text-accent-contrast">
                <span>Certificate of Conformance</span>
                <span aria-hidden="true">·</span>
                <span>Inspection scope by quotation</span>
                <span aria-hidden="true">·</span>
                <span>Packing requirements by destination</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ordering — How Ordering Works */}
      <section className="py-10">
        <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
                Ordering
              </span>
              <h2 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
                How Ordering Works
              </h2>
            </div>
            <RfqTrigger className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap">
              Request a quote <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </RfqTrigger>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PAGE_CONTENT.home.orderingSteps.map((step) => (
              <article key={step.step} className="bg-surface border border-border rounded-2xl p-6 card-hover flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                    <span className="font-mono text-xs font-semibold text-primary">Step {step.step}</span>
                    <span className="font-mono text-[11px] font-semibold text-accent tabular-nums">
                      {step.step} / {PAGE_CONTENT.home.orderingSteps.length.toString().padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-primary mt-4">{step.title}</h3>
                  <p className="text-xs text-muted mt-2 leading-relaxed">{step.description}</p>
                </div>
                <div className="font-mono text-[11px] text-muted">{step.reference}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-10">
        <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold text-accent tracking-normal">
                Why Choose Us
              </span>
              <h2 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
                Built for Critical Turbine &amp; Plant Procurement
              </h2>
            </div>
            <Link
              href="/services"
              className="text-xs font-semibold text-accent hover:text-primary inline-flex items-center gap-1"
            >
              <span>Explore procurement services</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <article className="group relative overflow-hidden bg-surface border border-border rounded-2xl p-6 card-hover flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center transition-colors group-hover:bg-accent group-hover:text-white">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted/60">01</span>
                </div>
                <h3 className="text-base font-semibold text-primary">Verified OEM &amp; Aftermarket</h3>
                <p className="text-xs text-muted mt-2 leading-relaxed">
                  Sourcing across OEM, OEM-equivalent, and serviceable assemblies with Certificate of Conformance (CoC) options.
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[10px] font-semibold text-accent">
                Traceable Supply
              </span>
            </article>

            <article className="group relative overflow-hidden bg-surface border border-border rounded-2xl p-6 card-hover flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center transition-colors group-hover:bg-accent group-hover:text-white">
                    <Zap className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted/60">02</span>
                </div>
                <h3 className="text-base font-semibold text-primary">24-Hour Quote Turnaround</h3>
                <p className="text-xs text-muted mt-2 leading-relaxed">
                  Same-day pricing and availability checks for urgent outages, scheduled CI/HGPI inspections, and spares kitting.
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[10px] font-semibold text-accent">
                Same-Day Response
              </span>
            </article>

            <article className="group relative overflow-hidden bg-surface border border-border rounded-2xl p-6 card-hover flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center transition-colors group-hover:bg-accent group-hover:text-white">
                    <Globe className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted/60">03</span>
                </div>
                <h3 className="text-base font-semibold text-primary">Global Export to {SITE_CONFIG.countriesServed} Countries</h3>
                <p className="text-xs text-muted mt-2 leading-relaxed">
                  Export-ready crating, HS classification, and coordinated air or sea freight from our Doral, Florida logistics desk.
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[10px] font-semibold text-accent">
                Worldwide Logistics
              </span>
            </article>

            <article className="group relative overflow-hidden bg-surface border border-border rounded-2xl p-6 card-hover flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center transition-colors group-hover:bg-accent group-hover:text-white">
                    <PackageCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted/60">04</span>
                </div>
                <h3 className="text-base font-semibold text-primary">No Minimum Order Quantity</h3>
                <p className="text-xs text-muted mt-2 leading-relaxed">
                  Order single critical sensors, gaskets, or full multi-line turbine outage BOMs without restrictive MOQs.
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[10px] font-semibold text-accent">
                Flexible Quantities
              </span>
            </article>
          </div>
        </div>
      </section>

      {/* Instant Parts Quote */}
      <InstantQuoteSection />

      {/* Technical Blog Preview + Internal Directory Links */}
      <section className="py-10">
        <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
                Engineering Guides
              </span>
              <h2 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
                Technical Insights &amp; Obsolescence Case Studies
              </h2>
            </div>
            <Link
              href="/blog"
              className="text-xs font-semibold text-accent hover:text-primary inline-flex items-center gap-1"
            >
              <span>Read All Guides</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {BLOG_POSTS.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${encodeURIComponent(post.slug)}`}
                className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div>
                  <CategoryIconPanel
                    category={`${post.category} ${post.title}`}
                    badge={post.readTime}
                    size="sm"
                  />
                  <div className="mt-3.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-md bg-background px-2 py-0.5 font-mono text-[10px] font-semibold text-primary border border-border/60">
                      {post.category}
                    </span>
                    <span className="font-mono text-[10px] text-muted tabular-nums">
                      {post.publishedAt}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold leading-snug text-primary transition-colors group-hover:text-accent">
                    <span className="line-clamp-2">{post.title}</span>
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                  <span className="text-[11px] font-medium text-muted">Technical Guide</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                    Read guide <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
        </div>
      </section>

      {/* Send us your requirement & Contact Details */}
      <section id="quotation" className="py-10 pb-16">
        <div className="max-w-[1320px] mx-auto px-6">
          <div className="bg-surface border border-border rounded-xl p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start shadow-sm">
            <div className="lg:col-span-5 flex flex-col gap-5">
              <ResilientImage
                src={IMAGES.heatExchanger}
                alt="Industrial shell and tube heat exchanger assembly"
                className="w-full h-44 object-cover rounded-2xl border border-border"
              />
              <div>
                <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
                  Get in Touch
                </span>
                <h2 className="text-2xl font-semibold text-primary mt-1">
                  Send us your requirement
                </h2>
                <p className="text-sm text-muted mt-1.5 leading-relaxed">
                  Share the OEM part number, quantity, equipment details, and destination. Current
                  availability, supply condition, pricing, and delivery estimates are confirmed in the quotation.
                </p>
              </div>
              <div className="bg-background border border-border rounded-2xl p-4 flex flex-col gap-3 text-xs text-foreground">
                <div className="font-mono text-[11px] font-semibold text-primary ">
                  Contact Details
                </div>
                <div>
                  <div className="font-semibold text-foreground">Office Address</div>
                  <div className="text-muted leading-relaxed mt-0.5">{SITE_CONFIG.address}</div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border">
                  <div>
                    <div className="font-semibold text-foreground">Phone &amp; WhatsApp</div>
                    <a
                      href={SITE_CONFIG.phoneHref}
                      className="font-mono font-semibold text-primary hover:underline mt-0.5 inline-block tabular-nums"
                    >
                      {SITE_CONFIG.phone}
                    </a>
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">Email</div>
                    <div className="flex flex-col mt-0.5">
                      <a
                        href={buildDirectGmailUrl(SITE_CONFIG.salesEmail)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-primary hover:underline"
                      >
                        {SITE_CONFIG.salesEmail}
                      </a>
                      <a
                        href={buildDirectGmailUrl(SITE_CONFIG.contactEmail)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted hover:text-primary"
                      >
                        {SITE_CONFIG.contactEmail}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <HomeQuotationForm />
          </div>
        </div>
      </section>

      <section className="max-w-[1320px] mx-auto px-6 py-8">
        <FaqSection
          questions={FAQS.home} variables={{ 'categories.length': categories.length }}
        />
      </section>
    </div>
  );
}
