'use client';

/**
 * Browser-side `Map<id, slug>` store for products, brands, and categories.
 *
 * Stores only `(id -> slug)` strings in memory (minimal footprint in MB even for
 * large catalogues) as data is fetched/displayed in the browser, with helpers
 * to inspect counts or export a 40k-chunked sitemap XML file.
 */

export const SITEMAP_CHUNK_SIZE = 40000;

interface BrowserSlugStore {
  products: Map<string, string>;
  brands: Map<string, string>;
  categories: Map<string, string>;
}

const MAX_BROWSER_PRODUCTS = 250_000;
const MAX_BROWSER_BRANDS = 25_000;
const MAX_BROWSER_CATEGORIES = 2_000;

function getBrowserStore(): BrowserSlugStore | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { __turbineBrowserSlugMap?: BrowserSlugStore };
  if (!win.__turbineBrowserSlugMap) {
    win.__turbineBrowserSlugMap = {
      products: new Map<string, string>(),
      brands: new Map<string, string>(),
      categories: new Map<string, string>(),
    };
  }
  return win.__turbineBrowserSlugMap;
}

function addPairs(
  map: Map<string, string>,
  items: Array<{ id?: string; slug?: string }>,
  maxSize: number
): void {
  for (const item of items) {
    const id = (item.id || '').trim();
    const slug = (item.slug || '').trim();
    if (!id || !slug) continue;
    if (!map.has(id) && map.size >= maxSize) break;
    map.set(id, slug);
  }
}

export function recordBrowserSlugs(payload: {
  products?: Array<{ id?: string; slug?: string }>;
  brands?: Array<{ id?: string; slug?: string }>;
  categories?: Array<{ id?: string; slug?: string }>;
}): void {
  const store = getBrowserStore();
  if (!store) return;
  if (payload.products?.length) addPairs(store.products, payload.products, MAX_BROWSER_PRODUCTS);
  if (payload.brands?.length) addPairs(store.brands, payload.brands, MAX_BROWSER_BRANDS);
  if (payload.categories?.length) addPairs(store.categories, payload.categories, MAX_BROWSER_CATEGORIES);
}

export function getBrowserSlugMapStats(): { products: number; brands: number; categories: number } {
  const store = getBrowserStore();
  if (!store) return { products: 0, brands: 0, categories: 0 };
  return {
    products: store.products.size,
    brands: store.brands.size,
    categories: store.categories.size,
  };
}

/** Generates a 40k-chunked sitemap XML string from the browser's recorded slug Maps. */
export function buildBrowserSitemapXml(baseUrl: string, chunkIndex = 0): string {
  const store = getBrowserStore();
  const origin = baseUrl.replace(/\/+$/, '');
  const lastmod = new Date().toISOString().split('T')[0];

  const urls: string[] = [];
  if (chunkIndex === 0) {
    const staticPaths = [
      '/',
      '/products',
      '/categories',
      '/brands',
      '/platforms',
      '/part-numbers',
      '/services',
      '/blog',
      '/faq',
      '/about',
      '/contact',
      '/disclaimer',
      '/privacy',
      '/terms',
    ];
    for (const p of staticPaths) urls.push(`${origin}${p}`);
    if (store) {
      for (const slug of store.categories.values()) {
        urls.push(`${origin}/categories/${encodeURIComponent(slug)}`);
      }
      for (const slug of store.brands.values()) {
        urls.push(`${origin}/brands/${encodeURIComponent(slug)}`);
      }
    }
  } else if (store) {
    const allProductSlugs = Array.from(store.products.values());
    const start = (chunkIndex - 1) * SITEMAP_CHUNK_SIZE;
    for (const slug of allProductSlugs.slice(start, start + SITEMAP_CHUNK_SIZE)) {
      urls.push(`${origin}/products/${encodeURIComponent(slug)}`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((loc) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`)
    .join('\n')}\n</urlset>`;
}
