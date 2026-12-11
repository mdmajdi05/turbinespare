import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { PartItem } from '@/types/catalog';
import { getCategoryImage } from '@/lib/catalog/product-content';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';

interface ProductCardProps {
  part: PartItem;
  onInspect?: (part: PartItem) => void;
  compact?: boolean;
}

/** Shows a real catalogue reference with a direct path to the detail page and contextual RFQ. */
export function ProductCard({ part, onInspect, compact = false }: ProductCardProps) {
  const imgSrc = part.img || getCategoryImage(part.cat);
  const datasheetHref = `/products/${encodeURIComponent(part.slug)}`;

  return (
    <article className="card-hover flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-4">
      <div>
        <Link href={datasheetHref} className="mb-3 block overflow-hidden bg-background p-2">
          <ResilientImage
            src={imgSrc}
            alt={part.img ? part.title : `${part.cat} catalogue reference image`}
            className={`w-full ${compact ? 'h-32' : 'h-36'} object-contain`}
          />
        </Link>
        <p className="font-mono text-[11px] font-medium text-muted">{part.oem} · {part.cat}</p>
        <h3 className="mt-1 min-h-[2.5rem] text-sm font-medium leading-5 text-primary">
          <Link href={datasheetHref} className="transition-colors hover:text-accent">{part.title}</Link>
        </h3>
        <p className="mt-1 break-all font-mono text-xs leading-5 text-muted tabular-nums">{part.part}</p>
        <p className="mt-2 text-xs leading-5 text-muted">Availability and supply condition confirmed by quotation</p>
      </div>

      <div className="flex flex-col gap-2">
        {onInspect ? (
          <button type="button" onClick={() => onInspect(part)} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-medium text-primary transition-colors hover:bg-background">
            View details
          </button>
        ) : (
          <Link href={datasheetHref} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-medium text-primary transition-colors hover:bg-background">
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
