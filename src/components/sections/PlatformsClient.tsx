'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Flame } from 'lucide-react';
import { PLATFORMS } from '@/lib/catalog/product-content';
import { CategoryIconPanel } from '@/components/ui/CategoryIcon';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';

type PlatformGroup = 'all' | 'ge' | 'siemens' | 'controls';

const FILTER_TABS: { id: PlatformGroup; label: string }[] = [
  { id: 'all', label: 'All Platforms' },
  { id: 'ge', label: 'GE Frames & LM' },
  { id: 'siemens', label: 'Siemens & Alstom' },
  { id: 'controls', label: 'Controls & Bently Nevada' },
];

export function PlatformsClient() {
  const [activeGroup, setActiveGroup] = useState<PlatformGroup>('all');

  const visiblePlatforms = PLATFORMS.filter(
    (p) => activeGroup === 'all' || p.group === activeGroup
  );

  return (
    <div className="py-6 pb-16">
      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-6">
        {/* Hero Header */}
        <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-primary to-[#0d3b42] text-white rounded-2xl p-6 sm:p-8 lg:p-10 shadow-md flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold text-accent-contrast backdrop-blur-sm">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fleet Support</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold mt-3 text-balance">
                Gas Turbine Platforms &amp; Control Systems
              </h1>
              <p className="text-sm text-muted-inverse mt-2 leading-relaxed">
                Browse spare-part references organized by turbine frame family, control platform, and vibration-monitoring architecture.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover whitespace-nowrap shadow-sm"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div role="group" aria-label="Filter platforms by manufacturer" className="flex flex-wrap gap-2">
            {FILTER_TABS.map((tab) => {
              const isActive = activeGroup === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveGroup(tab.id)}
                  className={
                    isActive
                      ? 'px-4 py-2 rounded-lg text-xs font-semibold bg-white text-primary transition-colors cursor-pointer whitespace-nowrap shadow-sm'
                      : 'px-4 py-2 rounded-lg text-xs font-semibold bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        <QuickAnswer>
          TurbineSpare organizes turbine and industrial control references into {PLATFORMS.length} platform groups. Each platform page identifies the model families, component systems, and related catalogue references recorded for that group. Confirm the exact equipment variant and part number before treating a listed item as compatible.
        </QuickAnswer>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visiblePlatforms.map((plat) => (
            <article
              key={plat.id}
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div>
                <Link href={`/platforms/${encodeURIComponent(plat.slug)}`} className="block mb-4">
                  <CategoryIconPanel
                    category={`${plat.tag} ${plat.title}`}
                    badge={plat.tag}
                    size="sm"
                  />
                </Link>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold leading-snug text-primary">
                    <Link
                      href={`/platforms/${encodeURIComponent(plat.slug)}`}
                      className="transition-colors group-hover:text-accent"
                    >
                      {plat.title}
                    </Link>
                  </h2>
                  <Link
                    href={`/platforms/${encodeURIComponent(plat.slug)}`}
                    aria-label={`Open ${plat.title} platform guide`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-white"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
                <p className="text-xs text-muted mt-2 leading-relaxed line-clamp-3">{plat.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/70">
                <Link
                  href={`/platforms/${encodeURIComponent(plat.slug)}`}
                  className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-primary transition-colors hover:border-primary/50 hover:bg-background whitespace-nowrap"
                >
                  Platform Guide <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <RfqTrigger
                  prefill={{ productName: plat.title, model: plat.tag }}
                  className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover whitespace-nowrap"
                >
                  Request quote
                </RfqTrigger>
              </div>
            </article>
          ))}
        </div>

        <section className="bg-surface border border-border rounded-2xl p-6 lg:p-8 flex flex-col gap-6 shadow-sm">
          <div>
            <span className="font-mono text-xs font-semibold text-accent tracking-normal">
              Outage &amp; Maintenance Support
            </span>
            <h2 className="text-xl lg:text-2xl font-semibold text-primary mt-1">
              Planned Inspections &amp; Unscheduled Outage Kitting
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-background border border-border rounded-xl p-5">
              <div className="font-mono text-xs font-semibold text-primary">
                CI · Combustion Inspection
              </div>
              <h3 className="text-sm font-semibold text-primary mt-1">Fuel Nozzles, Liners &amp; Seals</h3>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                Complete combustion hardware kits, cross-fire tubes, retainers, and gaskets staged
                ahead of scheduled turbine outages.
              </p>
            </div>
            <div className="bg-background border border-border rounded-xl p-5">
              <div className="font-mono text-xs font-semibold text-primary">
                HGPI · Hot Gas Path
              </div>
              <h3 className="text-sm font-semibold text-primary mt-1">Blades, Nozzles &amp; Shrouds</h3>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                Coordinated sourcing for turbine buckets, stationary vanes, transition pieces, and
                high-temperature fasteners.
              </p>
            </div>
            <div className="bg-background border border-border rounded-xl p-5">
              <div className="font-mono text-xs font-semibold text-primary">
                I&amp;C · Controls &amp; Monitoring
              </div>
              <h3 className="text-sm font-semibold text-primary mt-1">Speedtronic &amp; Bently Nevada</h3>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                Legacy rack spares, power supplies, I/O cards, proximitor probes, and extension
                cables with bench-test verification options.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
