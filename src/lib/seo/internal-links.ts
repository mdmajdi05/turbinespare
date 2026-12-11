import internalLinks from '@/data/internal-links.json';
import type { InternalLinkItem } from '@/types/catalog';

/** Shared internal-navigation copy is maintained in internal-links.json. */
export const CORE_INTERNAL_LINKS = internalLinks.CORE_INTERNAL_LINKS as InternalLinkItem[];

export function getCategoryCrossLinks(categorySlug: string): InternalLinkItem[] {
  return internalLinks.CATEGORY_CROSS_LINKS.map((item) => ({
    label: item.label,
    href: item.href || item.hrefTemplate?.replace('{{categorySlug}}', encodeURIComponent(categorySlug)) || '/',
  }));
}
