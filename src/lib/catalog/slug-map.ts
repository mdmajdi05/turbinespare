/**
 * Lightweight server-side `Map<id, slug>` registry.
 *
 * Captures every fetched product, brand, and category `(id -> slug)` pair as
 * the app naturally serves API responses (zero extra API requests). Only stores
 * short ID and slug strings so memory stays small even at large scale.
 */

export interface SlugMapRegistry {
  products: Map<string, string>;
  brands: Map<string, string>;
  categories: Map<string, string>;
}

const MAX_PRODUCT_ENTRIES = 250_000;
const MAX_BRAND_ENTRIES = 25_000;
const MAX_CATEGORY_ENTRIES = 2_000;

declare global {
  var __turbineSlugMapRegistry: SlugMapRegistry | undefined;
}

export function getServerSlugMap(): SlugMapRegistry {
  if (!globalThis.__turbineSlugMapRegistry) {
    globalThis.__turbineSlugMapRegistry = {
      products: new Map<string, string>(),
      brands: new Map<string, string>(),
      categories: new Map<string, string>(),
    };
  }
  return globalThis.__turbineSlugMapRegistry;
}

function recordEntries(
  map: Map<string, string>,
  entries: Array<{ id?: string; slug?: string }>,
  maxSize: number
): void {
  for (const entry of entries) {
    const id = (entry.id || '').trim();
    const slug = (entry.slug || '').trim();
    if (!id || !slug) continue;
    if (!map.has(id) && map.size >= maxSize) {
      // Bound memory strictly by skipping additions past maxSize.
      break;
    }
    map.set(id, slug);
  }
}

export function recordProductSlugs(entries: Array<{ id?: string; slug?: string }>): void {
  recordEntries(getServerSlugMap().products, entries, MAX_PRODUCT_ENTRIES);
}

export function recordBrandSlugs(entries: Array<{ id?: string; slug?: string }>): void {
  recordEntries(getServerSlugMap().brands, entries, MAX_BRAND_ENTRIES);
}

export function recordCategorySlugs(entries: Array<{ id?: string; slug?: string }>): void {
  recordEntries(getServerSlugMap().categories, entries, MAX_CATEGORY_ENTRIES);
}

export function getRecordedProductSlugs(): string[] {
  return Array.from(getServerSlugMap().products.values());
}

export function getRecordedBrandSlugs(): string[] {
  return Array.from(getServerSlugMap().brands.values());
}

export function getRecordedCategorySlugs(): string[] {
  return Array.from(getServerSlugMap().categories.values());
}

export function getSlugMapStats() {
  const reg = getServerSlugMap();
  return {
    products: reg.products.size,
    brands: reg.brands.size,
    categories: reg.categories.size,
  };
}
