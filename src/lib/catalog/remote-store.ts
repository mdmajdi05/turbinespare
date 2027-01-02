/**
 * Unified server-side catalog facade:
 * 1. Fetches live data from the external Catalog Admin API (`/api/v1/*`).
 * 2. Dynamically filters categories, brands, and products using `src/data/categories.js`
 *    and `src/data/brands.js` (zero script/restart needed when those files change).
 * 3. Maps products to categories via `tags` slugs so no category shows 0 products.
 * 4. Automatically falls back to the local 20k-product store on any API failure.
 * 5. Scalable for 2M+ products, 160+ categories, and 18k+ brands via server-side pagination.
 */

import type {
  BrandMeta,
  BrandsResponse,
  CatalogMetaResponse,
  CategoryMeta,
  PartItem,
  ProductsResponse,
} from '@/types/catalog';
import {
  getAllowedBrands,
  getAllowedCategories,
  isBrandAllowed,
  isCategoryAllowed,
  isProductAllowed,
} from './allowlist';
import {
  fetchRemoteBrands,
  fetchRemoteBrandsPage,
  fetchRemoteCategories,
  fetchRemoteProductBySlug,
  fetchRemoteProducts,
  fetchRemoteTotals,
} from './remote-api';
import {
  getBrandBySlug,
  getCatalogMeta,
  getCategoryBySlug,
  getProductBySlugOrPart,
  queryCatalogProducts,
} from './store';
import { toSlug } from './slugs';

/**
 * Fetches live catalog metadata (categories, brands, and TRUE total counts)
 * from the external API, filtered dynamically by `src/data/categories.js` and `src/data/brands.js`.
 * Falls back to the local 20k store on failure — never returns 0 brands when valid brands exist.
 */
export async function getLiveCatalogMeta(): Promise<CatalogMetaResponse> {
  const local = getCatalogMeta();
  const catAllow = getAllowedCategories();
  const brandAllow = getAllowedBrands();

  const [remoteCats, remoteBrands, totals] = await Promise.all([
    fetchRemoteCategories(),
    fetchRemoteBrands(),
    fetchRemoteTotals(),
  ]);

  if (!remoteCats && !remoteBrands && totals.totalProducts === null) {
    return {
      ...local,
      totalCategories: local.categories.length,
      totalBrands: brandAllow.list.length > 0 ? brandAllow.list.length : local.brands.length,
    };
  }

  // Filter categories dynamically by src/data/categories.js
  const filteredRemoteCats = remoteCats
    ? remoteCats.filter((c) => isCategoryAllowed(c.slug, c.name, catAllow))
    : [];
  const baseCategories = filteredRemoteCats.length > 0 ? filteredRemoteCats : local.categories;

  // Merge local fallback counts for any allowed category whose remote primary count is 0
  // so no category unexpectedly shows 0 products.
  const localCatBySlug = new Map(local.categories.map((c) => [c.slug.toLowerCase(), c]));
  const categories: CategoryMeta[] = baseCategories
    .map((cat) => {
      if (cat.count > 0) return cat;
      const localMatch = localCatBySlug.get(cat.slug.toLowerCase());
      return localMatch && localMatch.count > 0 ? { ...cat, count: localMatch.count } : cat;
    })
    .sort((a, b) => b.count - a.count);

  // Filter brands dynamically by src/data/brands.js.
  // Because the remote API has 18,260+ brands and page 1 may only contain newer 1-product brands,
  // fall back to our top local brands if the allowlist filter empties page 1.
  const filteredRemoteBrands = remoteBrands
    ? remoteBrands.filter((b) => isBrandAllowed(b.slug, b.name, brandAllow))
    : [];
  const brands: BrandMeta[] = (
    filteredRemoteBrands.length >= 6 ? filteredRemoteBrands : local.brands
  ).sort((a, b) => b.count - a.count);

  // Compute accurate total counts (never 0 when allowlist or local data exists).
  const totalProducts = totals.totalProducts ?? local.totalProducts;
  const totalCategories =
    catAllow.list.length > 0
      ? Math.min(totals.totalCategories ?? catAllow.list.length, catAllow.list.length)
      : totals.totalCategories ?? categories.length;
  const totalBrands =
    brandAllow.list.length > 0
      ? Math.min(totals.totalBrands ?? brandAllow.list.length, brandAllow.list.length)
      : totals.totalBrands ?? brands.length;

  const groups =
    local.groups.length > 0
      ? local.groups
      : [
          {
            name: 'OEM Manufacturers',
            description: 'Active industrial and gas turbine spare-part manufacturers.',
            brands,
          },
        ];

  return {
    totalProducts,
    totalCategories: Math.max(totalCategories, categories.length),
    totalBrands: Math.max(totalBrands, brands.length),
    featuredTotal: totalProducts,
    categories,
    brands,
    groups,
  };
}

/**
 * Scalable server-side paginated query for brands (18k+ supported without shipping all to browser).
 */
export async function queryLiveBrands(options: {
  page?: number;
  limit?: number;
  q?: string;
} = {}): Promise<BrandsResponse> {
  const page = Math.max(1, Math.trunc(options.page || 1));
  const limit = Math.min(100, Math.max(1, Math.trunc(options.limit || 48)));
  const q = (options.q || '').trim();
  const brandAllow = getAllowedBrands();

  const remote = await fetchRemoteBrandsPage({ page, limit, q: q || undefined });
  if (remote && remote.items.length > 0) {
    const allowed = remote.items.filter((b) => isBrandAllowed(b.slug, b.name, brandAllow));
    if (allowed.length > 0) {
      return {
        items: allowed,
        total: remote.total,
        page: remote.page,
        limit: remote.limit,
        totalPages: remote.totalPages,
      };
    }
  }

  // Fallback to local brands + allowlist entries (searchable & paginated).
  const local = getCatalogMeta();
  const localBySlug = new Map(local.brands.map((b) => [b.slug.toLowerCase(), b]));

  let source: BrandMeta[];
  if (brandAllow.list.length > 0) {
    source = brandAllow.list.map((entry) => {
      const hit = localBySlug.get(entry.slug.toLowerCase());
      if (hit) return hit;
      return {
        name: entry.name,
        slug: entry.slug,
        count: 0,
        listedCount: 0,
        group: 'OEM Manufacturers',
        categories: [],
        description: `${entry.name} industrial & gas turbine components supplied by TurbineSpare.`,
      };
    });
  } else {
    source = [...local.brands];
  }

  if (q) {
    const qLower = q.toLowerCase();
    source = source.filter(
      (b) => b.name.toLowerCase().includes(qLower) || b.slug.toLowerCase().includes(qLower)
    );
  } else {
    // Put brands with product counts first so page 1 is always rich & useful.
    source.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }

  const total = source.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;

  return {
    items: source.slice(start, start + limit),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

/**
 * Fetches live paginated products from the external API with dynamic allowlist filtering
 * and tag-based category mapping. Falls back to the local 20k store on failure.
 */
export async function queryLiveCatalogProducts(options: {
  q?: string;
  categories?: string[];
  brands?: string[];
  typeKeywords?: string[];
  startsWith?: string;
  page?: number;
  limit?: number;
}): Promise<ProductsResponse> {
  const catAllow = getAllowedCategories();
  const brandAllow = getAllowedBrands();

  const needsLocalOnlyFilters =
    Boolean(options.startsWith) ||
    (options.typeKeywords && options.typeKeywords.length > 0) ||
    (options.categories && options.categories.length > 1) ||
    (options.brands && options.brands.length > 1);

  if (needsLocalOnlyFilters) {
    return queryCatalogProducts(options);
  }

  const singleCat = options.categories?.[0];
  const singleBrand = options.brands?.[0];

  const remote = await fetchRemoteProducts({
    q: options.q,
    category: singleCat ? toSlug(singleCat) : undefined,
    brand: singleBrand ? toSlug(singleBrand) : undefined,
    page: options.page,
    limit: options.limit,
  });

  if (!remote) {
    return queryCatalogProducts(options);
  }

  const filteredItems = remote.items.filter((item) =>
    isProductAllowed(
      {
        cat: item.cat,
        catSlug: item.catSlug,
        oem: item.oem,
        brandSlug: item.brandSlug,
        tags: item.tags,
      },
      catAllow,
      brandAllow
    )
  );

  if (filteredItems.length === 0 && remote.items.length > 0) {
    const localRes = queryCatalogProducts(options);
    if (localRes.total > 0) return localRes;
  }

  return {
    items: filteredItems,
    total: remote.total,
    page: remote.page,
    limit: remote.limit,
    totalPages: remote.totalPages,
  };
}

/** Fetches a single product from the external API, falling back to the local 20k store. */
export async function getLiveProductBySlug(slugOrId: string): Promise<PartItem | undefined> {
  const remote = await fetchRemoteProductBySlug(slugOrId);
  if (remote) return remote;
  return getProductBySlugOrPart(slugOrId);
}

/** Fetches a category by slug from live metadata, falling back to the local store. */
export async function getLiveCategoryBySlug(slug: string): Promise<CategoryMeta | undefined> {
  const target = slug.trim().toLowerCase();
  const meta = await getLiveCatalogMeta();
  const found = meta.categories.find((c) => c.slug.toLowerCase() === target);
  return found ?? getCategoryBySlug(slug);
}

/** Fetches a brand by slug from live API/metadata, falling back to local store or allowlist. */
export async function getLiveBrandBySlug(slug: string): Promise<BrandMeta | undefined> {
  const target = slug.trim().toLowerCase();
  const localHit = getBrandBySlug(slug);
  if (localHit) return localHit;

  const remotePage = await fetchRemoteBrandsPage({ page: 1, limit: 20, q: target.replace(/-/g, ' ') });
  const exactRemote = remotePage?.items.find((b) => b.slug.toLowerCase() === target);
  if (exactRemote) return exactRemote;

  const allow = getAllowedBrands();
  const allowHit = allow.list.find((b) => b.slug.toLowerCase() === target);
  if (allowHit) {
    return {
      name: allowHit.name,
      slug: allowHit.slug,
      count: 0,
      listedCount: 0,
      group: 'OEM Manufacturers',
      categories: [],
      description: `${allowHit.name} industrial & gas turbine components supplied by TurbineSpare.`,
    };
  }
  return undefined;
}
