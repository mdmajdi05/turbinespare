import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getCatalogMeta } from '@/lib/catalog/store';
import type { InternalLinkItem } from '@/types/catalog';

export function InternalLinksBlock({
  heading = 'Explore Related Catalog Directories',
  links,
}: {
  heading?: string;
  links: InternalLinkItem[];
}) {
  const { totalProducts, brands } = getCatalogMeta();
  const topOems = [...brands]
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
    .map((brand) => brand.name)
    .join(', ');
  const dynamicLinks = links.map((item) => {
    if (item.href === '/products') {
      return { ...item, label: `All ${totalProducts.toLocaleString()}+ Spare Parts` };
    }
    if (item.href === '/brands') {
      return {
        ...item,
        label: `${brands.length}+ OEM Brands Directory`,
        note: topOems,
      };
    }
    return item;
  });

  return (
    <section className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
      <div className="font-mono text-[11px] font-semibold text-accent  tracking-normal">
        Catalog Shortcuts
      </div>
      <h2 className="text-lg font-semibold text-primary mt-1 mb-4">{heading}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {dynamicLinks.map((item) => (
          <Link
            key={item.href + item.label}
            href={item.href}
            className="flex items-center justify-between gap-3 bg-background/70 hover:bg-accent-soft border border-border hover:border-accent-line rounded-xl px-4 py-3 transition-colors group"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-primary group-hover:text-accent-hover break-words">
                {item.label}
              </div>
              {item.note && (
                <div className="text-[11px] text-muted break-words mt-0.5">{item.note}</div>
              )}
            </div>
            <ArrowRight
              className="w-3.5 h-3.5 text-accent shrink-0 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
