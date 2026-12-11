'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PLATFORMS } from '@/lib/catalog/product-content';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';

type PlatformGroup = 'all' | 'ge' | 'siemens' | 'controls';

const FILTER_TABS: { id: PlatformGroup; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ge', label: 'GE' },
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
      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-8">
        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Fleet Support
            </span>
            <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
              Gas Turbine Platforms &amp; Control Systems
            </h1>
            <p className="text-sm text-muted mt-1">
              Catalogue references and control hardware across heavy-duty, aeroderivative, and
              industrial turbine frame families.
            </p>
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
                      ? 'px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-white transition-colors cursor-pointer whitespace-nowrap'
                      : 'px-4 py-2 rounded-lg text-xs font-semibold bg-background border border-border text-primary hover:border-primary transition-colors cursor-pointer whitespace-nowrap'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <QuickAnswer>
          TurbineSpare organizes turbine and industrial control references into {PLATFORMS.length} platform groups. Each platform page identifies the model families, component systems, and related catalogue references recorded for that group. Confirm the exact equipment variant and part number before treating a listed item as compatible.
        </QuickAnswer>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visiblePlatforms.map((plat) => (
            <div
              key={plat.id}
              className="bg-surface border border-border rounded-2xl p-6 flex flex-col justify-between gap-5 card-hover"
            >
              <div>
                <div className="font-mono text-[11px] font-semibold text-accent  tracking-normal">
                  {plat.tag}
                </div>
                <h2 className="text-lg font-semibold text-primary mt-2">
                  <Link href={`/platforms/${plat.slug}`} className="hover:text-accent">
                    {plat.title}
                  </Link>
                </h2>
                <p className="text-xs text-muted mt-2 leading-relaxed">{plat.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/platforms/${plat.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-primary text-primary hover:bg-background text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Platform Guide →
                </Link>
                <RfqTrigger prefill={{ productName: plat.title, model: plat.tag }} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover whitespace-nowrap">
                  Request quote
                </RfqTrigger>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-col gap-6 shadow-sm">
          <div>
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Outage &amp; Maintenance Support
            </span>
            <h2 className="text-xl lg:text-2xl font-semibold text-primary mt-1">
              Planned Inspections &amp; Unscheduled Outage Kitting
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-background border border-border rounded-2xl p-5">
              <div className="font-mono text-xs font-semibold text-primary ">
                CI · Combustion Inspection
              </div>
              <h3 className="text-sm font-semibold text-primary mt-1">Fuel Nozzles, Liners &amp; Seals</h3>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                Complete combustion hardware kits, cross-fire tubes, retainers, and gaskets staged
                ahead of scheduled turbine outages.
              </p>
            </div>
            <div className="bg-background border border-border rounded-2xl p-5">
              <div className="font-mono text-xs font-semibold text-primary ">
                HGPI · Hot Gas Path
              </div>
              <h3 className="text-sm font-semibold text-primary mt-1">
                Nozzles, Buckets &amp; Shrouds
              </h3>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                First- and second-stage stationary nozzles, rotating blades, and shroud segments
                reviewed using the equipment frame, serial context, and drawing revision supplied with the enquiry.
              </p>
            </div>
            <div className="bg-background border border-border rounded-2xl p-5">
              <div className="font-mono text-xs font-semibold text-primary ">
                MI · Controls &amp; Protection
              </div>
              <h3 className="text-sm font-semibold text-primary mt-1">
                Vibration &amp; Governor Spares
              </h3>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                Bently Nevada 3300/3500 modules, proximity probes, Speedtronic Mark IV/V cards, and
                Woodward actuators for major overhauls.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
