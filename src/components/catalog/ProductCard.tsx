import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { PartItem } from '@/types/catalog';
import { ProductIconPanel } from '@/components/ui/CategoryIcon';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';

interface ProductCardProps {
  part: PartItem;
  onInspect?: (part: PartItem) => void;
  compact?: boolean;
}

/** Shows a real catalogue reference with a crisp SVG category icon, detail link, and contextual RFQ. */
export function ProductCard({ part, onInspect, compact = false }: ProductCardProps) {
  const datasheetHref = `/products/${encodeURIComponent(part.slug)}`;

  return (
    <article className="group card-hover flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm transition-all hover:border-accent/40">
      <div>
        <Link href={datasheetHref} className="mb-3.5 block">
          <ProductIconPanel size={compact ? 'sm' : 'md'} />
        </Link>
        <p className="font-mono text-[11px] font-medium text-muted line-clamp-1">
          {part.oem} · {part.cat}
        </p>
        <h3 className="mt-1 min-h-[2.5rem] text-sm font-semibold leading-5 text-primary">
          <Link href={datasheetHref} className="line-clamp-2 transition-colors hover:text-accent">
            {part.title}
          </Link>
        </h3>
        <div className="mt-2 inline-flex max-w-full items-center rounded-md bg-background px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground tabular-nums break-all border border-border/60">
          PN: {part.part}
        </div>
        <p className="mt-2 text-xs leading-5 text-muted">
          Availability and supply condition confirmed by quotation
        </p>
      </div>

      <div className="flex flex-col gap-2 pt-2 border-t border-border/60">
        {onInspect ? (
          <button
            type="button"
            onClick={() => onInspect(part)}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-medium text-primary transition-colors hover:bg-background"
          >
            View details
          </button>
        ) : (
          <Link
            href={datasheetHref}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-medium text-primary transition-colors hover:border-primary/40 hover:bg-background"
          >
            Part details <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
        <RfqTrigger
          prefill={{ productName: part.title, partNumber: part.part }}
          className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
        >
          Request quote
        </RfqTrigger>
      </div>
    </article>
  );
}
