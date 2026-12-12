'use client';

import { CheckCircle2, PackageCheck } from 'lucide-react';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';

interface SourcingProductCardProps {
  query: string;
  brandLabel?: string;
  variant?: 'card' | 'compact';
  onReset?: () => void;
}

/**
 * Displays a confirmation card when a user searches for any model name or part number
 * that is not directly listed in the indexed SKU list, confirming it is available for sourcing.
 */
export function SourcingProductCard({
  query,
  brandLabel,
  variant = 'card',
  onReset,
}: SourcingProductCardProps) {
  const cleanQuery = query.trim();
  const prefill = { productName: cleanQuery, partNumber: cleanQuery };

  if (variant === 'compact') {
    return (
      <div className="p-4 flex flex-col gap-2.5 bg-surface">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Available for Sourcing
          </span>
          <span className="text-[11px] font-medium text-muted shrink-0">
            {brandLabel || 'OEM / Global Stock'}
          </span>
        </div>

        <div>
          <div className="font-mono text-xs font-semibold text-accent break-all">
            {cleanQuery}
          </div>
          <div className="text-xs font-semibold text-primary break-words mt-0.5">
            {cleanQuery} — Industrial &amp; Turbine Spare Part
          </div>
          <p className="text-[11px] text-muted mt-1 leading-relaxed">
            Yes, this model is available through our OEM &amp; global surplus network. Request a quote to confirm stock &amp; lead time.
          </p>
        </div>

        <RfqTrigger
          prefill={prefill}
          className="inline-flex min-h-9 w-full items-center justify-center rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
        >
          Request quote for &ldquo;{cleanQuery}&rdquo; →
        </RfqTrigger>
      </div>
    );
  }

  return (
    <article className="card-hover flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div>
        <div className="mb-3 flex h-36 flex-col items-center justify-center gap-2 rounded-lg bg-background p-4 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
            <PackageCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Available for Sourcing
          </span>
        </div>

        <p className="font-mono text-[11px] font-medium text-muted">
          {brandLabel || 'Multi-OEM Sourcing'} · Global Stock
        </p>
        <h3 className="mt-1 min-h-[2.5rem] text-sm font-medium leading-5 text-primary break-words">
          {cleanQuery} — Spare Part &amp; Assembly
        </h3>
        <p className="mt-1 break-all font-mono text-xs leading-5 text-accent font-semibold tabular-nums">
          {cleanQuery}
        </p>
        <p className="mt-2 text-xs leading-5 text-muted">
          Yes — this model/part is available in OEM new, equivalent, or serviceable condition. Availability and lead time confirmed by quotation.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <RfqTrigger
          prefill={prefill}
          className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
        >
          Request quote
        </RfqTrigger>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-border px-4 py-2 text-xs font-medium text-primary transition-colors hover:bg-background cursor-pointer"
          >
            Browse all parts
          </button>
        )}
      </div>
    </article>
  );
}
