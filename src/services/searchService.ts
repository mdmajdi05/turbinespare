import type { SearchResponse } from '@/types/catalog';
import { getCatalogMeta, queryCatalogProducts } from '@/lib/catalog/store';
import {
  getLiveCatalogMeta,
  queryLiveBrands,
  queryLiveCatalogProducts,
} from '@/lib/catalog/remote-store';

export function executeInstantSearch(rawQuery: string, limit = 8): SearchResponse {
  const query = rawQuery.trim();
  const meta = getCatalogMeta();

  if (!query) {
    return {
      query: '',
      products: [],
      brands: [],
      categories: [],
      totalMatched: 0,
    };
  }

  const qLower = query.toLowerCase();
  const matchedBrands = meta.brands
    .filter((b) => b.name.toLowerCase().includes(qLower) || b.group.toLowerCase().includes(qLower))
    .slice(0, 4);

  const matchedCategories = meta.categories
    .filter(
      (c) =>
        c.name.toLowerCase().includes(qLower) ||
        c.short.toLowerCase().includes(qLower) ||
        c.description.toLowerCase().includes(qLower)
    )
    .slice(0, 3);

  const productRes = queryCatalogProducts({
    q: query,
    page: 1,
    limit: Math.min(12, Math.max(1, limit)),
  });

  return {
    query,
    products: productRes.items,
    brands: matchedBrands,
    categories: matchedCategories,
    totalMatched: productRes.total,
  };
}

/** Dynamic instant search backed by the live Catalog API with local 20k fallback. */
export async function executeLiveInstantSearch(rawQuery: string, limit = 8): Promise<SearchResponse> {
  const query = rawQuery.trim();
  if (!query) {
    return {
      query: '',
      products: [],
      brands: [],
      categories: [],
      totalMatched: 0,
    };
  }

  const qLower = query.toLowerCase();
  const [meta, brandsRes, productRes] = await Promise.all([
    getLiveCatalogMeta(),
    queryLiveBrands({ page: 1, limit: 4, q: query }),
    queryLiveCatalogProducts({
      q: query,
      page: 1,
      limit: Math.min(12, Math.max(1, limit)),
    }),
  ]);

  const matchedCategories = meta.categories
    .filter(
      (c) =>
        c.name.toLowerCase().includes(qLower) ||
        c.short.toLowerCase().includes(qLower) ||
        c.description.toLowerCase().includes(qLower)
    )
    .slice(0, 3);

  return {
    query,
    products: productRes.items,
    brands: brandsRes.items,
    categories: matchedCategories,
    totalMatched: productRes.total,
  };
}

export { PART_NUMBER_PREFIXES } from '@/config/site';

export function queryPartNumberDirectory(options: {
  prefix?: string;
  brand?: string;
  q?: string;
  page?: number;
  limit?: number;
}) {
  const prefix = options.prefix && options.prefix !== 'ALL' ? options.prefix : undefined;
  return queryCatalogProducts({
    startsWith: prefix,
    brands: options.brand ? [options.brand] : undefined,
    q: options.q,
    page: options.page || 1,
    limit: options.limit || 50,
  });
}
