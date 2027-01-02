/**
 * Server-only client for the external Catalog Admin REST API (`/api/v1/*`).
 *
 * Implements Bearer token auth (`API_TOKEN` or `CATALOG_API_KEY`),
 * in-memory TTL caching, timeout handling, and rate-limit protection
 * for the 10,000 RPM token budget.
 *
 * Never import this module from Client Components.
 */

import type { BrandMeta, BrandsResponse, CategoryMeta, PartItem, ProductsResponse } from '@/types/catalog';
import { toSlug } from './slugs';
import {
  recordBrandSlugs,
  recordCategorySlugs,
  recordProductSlugs,
} from './slug-map';

const DEFAULT_TIMEOUT_MS = 8000;
const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const LOCAL_RPM_SOFT_LIMIT = 8000; // headroom under 10,000 RPM token limit
const MAX_CACHE_ENTRIES = 500;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

interface RateLimitState {
  windowStart: number;
  count: number;
  remoteRemaining: number | null;
  remoteResetAt: number | null;
}

interface RemoteApiConfig {
  baseUrl: string;
  token: string;
  timeoutMs: number;
  cacheTtlMs: number;
}

interface RemotePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RemoteListResponse<T> {
  data: T[];
  pagination: RemotePagination;
}

export interface RemoteProduct {
  id?: string;
  partNumber?: string;
  slug?: string;
  shortDescription?: string;
  displayTitle?: string | null;
  description?: string | null;
  manufacturer?: string | null;
  category?: string | null;
  categorySlug?: string | null;
  categories?: Array<{ id?: string; name?: string; slug?: string }>;
  tags?: string[];
  keywords?: string;
  imageUrl?: string | null;
  datasheetUrl?: string | null;
  condition?: string | null;
  stockStatus?: string | null;
  nsn?: string | null;
  cage?: string | null;
  fsg?: string | null;
  fsc?: string | null;
  updatedAt?: string;
}

export interface RemoteCategory {
  id?: string;
  kind?: string;
  name?: string;
  slug?: string;
  group?: string | null;
  description?: string | null;
  longDescription?: string | null;
  partCount?: number | null;
  productCount?: number | null;
}

export interface RemoteBrand {
  id?: string;
  name?: string;
  slug?: string;
  description?: string | null;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  productCount?: number | null;
}

declare global {
  var __turbineRemoteApiCache: Map<string, CacheEntry<unknown>> | undefined;
  var __turbineRemoteRateLimit: RateLimitState | undefined;
}

function getCacheMap(): Map<string, CacheEntry<unknown>> {
  if (!globalThis.__turbineRemoteApiCache) {
    globalThis.__turbineRemoteApiCache = new Map();
  }
  return globalThis.__turbineRemoteApiCache;
}

function getRateState(): RateLimitState {
  if (!globalThis.__turbineRemoteRateLimit) {
    globalThis.__turbineRemoteRateLimit = {
      windowStart: Date.now(),
      count: 0,
      remoteRemaining: null,
      remoteResetAt: null,
    };
  }
  return globalThis.__turbineRemoteRateLimit;
}

export function getRemoteApiConfig(): RemoteApiConfig | null {
  const rawBase = (process.env.CATALOG_API_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.API_TOKEN || process.env.CATALOG_API_KEY || '').trim();
  if (!rawBase || !token) return null;

  let baseUrl = rawBase;
  if (!/^https?:\/\//i.test(baseUrl)) return null;

  const parsedTimeout = Number(process.env.CATALOG_API_TIMEOUT_MS);
  const timeoutMs =
    Number.isFinite(parsedTimeout) && parsedTimeout >= 1000 && parsedTimeout <= 60000
      ? parsedTimeout
      : DEFAULT_TIMEOUT_MS;

  const parsedTtl = Number(process.env.CATALOG_API_CACHE_TTL_MS);
  const cacheTtlMs =
    Number.isFinite(parsedTtl) && parsedTtl >= 0 && parsedTtl <= 3600000
      ? parsedTtl
      : DEFAULT_CACHE_TTL_MS;

  return { baseUrl, token, timeoutMs, cacheTtlMs };
}

function canIssueRequest(): boolean {
  const state = getRateState();
  const now = Date.now();
  if (now - state.windowStart >= 60_000) {
    state.windowStart = now;
    state.count = 0;
  }
  if (state.count >= LOCAL_RPM_SOFT_LIMIT) return false;
  if (state.remoteRemaining !== null && state.remoteRemaining <= 5) {
    if (state.remoteResetAt && now < state.remoteResetAt) return false;
  }
  return true;
}

function readCache<T>(key: string): T | undefined {
  const cache = getCacheMap();
  const hit = cache.get(key);
  if (!hit) return undefined;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return undefined;
  }
  return hit.value as T;
}

function writeCache<T>(key: string, value: T, ttlMs: number): void {
  if (ttlMs <= 0) return;
  const cache = getCacheMap();
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

async function fetchJson<T>(
  endpointPath: string,
  params?: Record<string, string | number | undefined>,
  timeoutOverrideMs?: number
): Promise<T | null> {
  const config = getRemoteApiConfig();
  if (!config) return null;

  const url = new URL(`${config.baseUrl}${endpointPath}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v === undefined || v === '') continue;
      url.searchParams.set(k, String(v));
    }
  }

  const cacheKey = url.toString();
  const cached = readCache<T>(cacheKey);
  if (cached !== undefined) return cached;

  if (!canIssueRequest()) return null;

  const state = getRateState();
  state.count += 1;

  const controller = new AbortController();
  const effectiveTimeout = timeoutOverrideMs ?? config.timeoutMs;
  const timer = setTimeout(() => controller.abort(), effectiveTimeout);

  try {
    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${config.token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
      signal: controller.signal,
    });

    const remHeader = res.headers.get('ratelimit-remaining');
    const resetHeader = res.headers.get('ratelimit-reset');
    if (remHeader !== null && Number.isFinite(Number(remHeader))) {
      state.remoteRemaining = Number(remHeader);
    }
    if (resetHeader !== null && Number.isFinite(Number(resetHeader))) {
      const resetVal = Number(resetHeader);
      state.remoteResetAt = resetVal > 1e12 ? resetVal : Date.now() + resetVal * 1000;
    }

    if (!res.ok) return null;

    const data = (await res.json()) as T;
    writeCache(cacheKey, data, config.cacheTtlMs);
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeRemoteProduct(p: RemoteProduct): PartItem {
  const oem = (p.manufacturer || 'OEM').trim() || 'OEM';
  const part = (p.partNumber || p.id || 'UNKNOWN').trim();
  const title = (p.displayTitle || p.shortDescription || part).trim();
  const primaryCatObj = Array.isArray(p.categories) && p.categories.length > 0 ? p.categories[0] : undefined;
  const catName = (primaryCatObj?.name || p.category || 'Turbine Parts').trim();
  const catSlug = (primaryCatObj?.slug || p.categorySlug || toSlug(catName)).trim().toLowerCase();
  const brandSlug = toSlug(oem);
  const slug = (p.slug || `${brandSlug}-${toSlug(part)}`).trim();

  const tags = Array.isArray(p.tags)
    ? p.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
    : [];

  const categorySlugs = new Set<string>();
  if (catSlug) categorySlugs.add(catSlug);
  if (Array.isArray(p.categories)) {
    for (const c of p.categories) {
      if (c?.slug) categorySlugs.add(String(c.slug).trim().toLowerCase());
    }
  }
  for (const tag of tags) categorySlugs.add(tag);

  const description = (
    p.description ||
    p.shortDescription ||
    `${title} — ${oem} ${catName} component indexed by part number for quotation enquiry.`
  ).trim();

  const keywords = (p.keywords || tags.join(' ')).trim();

  return {
    id: p.id || `${brandSlug}-${part}`,
    slug,
    part,
    title,
    oem,
    brandSlug,
    cat: catName,
    catSlug,
    description,
    keywords,
    tags,
    categorySlugs: Array.from(categorySlugs),
    source: 'featured',
    ...(p.imageUrl ? { img: p.imageUrl } : {}),
  };
}

function normalizeRemoteCategory(c: RemoteCategory): CategoryMeta | null {
  const name = (c.name || '').trim();
  if (!name) return null;
  const slug = (c.slug || toSlug(name)).trim().toLowerCase();
  const count =
    typeof c.productCount === 'number' && Number.isFinite(c.productCount) && c.productCount > 0
      ? c.productCount
      : typeof c.partCount === 'number' && Number.isFinite(c.partCount) && c.partCount > 0
        ? c.partCount
        : 0;

  return {
    name,
    short: name,
    slug,
    description:
      (c.description || c.longDescription || `Browse indexed ${name.toLowerCase()} spare-part references.`).trim(),
    count,
    featuredCount: typeof c.partCount === 'number' ? c.partCount : undefined,
    subTypes: [],
  };
}

function normalizeRemoteBrand(b: RemoteBrand): BrandMeta | null {
  const name = (b.name || '').trim();
  if (!name) return null;
  const slug = (b.slug || toSlug(name)).trim().toLowerCase();
  const count =
    typeof b.productCount === 'number' && Number.isFinite(b.productCount) && b.productCount >= 0
      ? b.productCount
      : 0;

  return {
    name,
    slug,
    count,
    listedCount: count,
    group: 'OEM Manufacturers',
    categories: [],
    description:
      (b.description || `${name} industrial & gas turbine components supplied by TurbineSpare.`).trim(),
  };
}

/**
 * Fetches paginated lists up to `maxPages` with bounded concurrency so we stay well below 10,000 RPM.
 */
async function fetchAllPaginated<T>(
  endpointPath: string,
  maxPages: number,
  extraParams?: Record<string, string | number | undefined>
): Promise<{ items: T[]; total: number } | null> {
  const first = await fetchJson<RemoteListResponse<T>>(endpointPath, {
    ...extraParams,
    page: 1,
    limit: 100,
  });
  if (!first || !Array.isArray(first.data)) return null;

  const totalPages = Math.min(Math.max(1, first.pagination?.totalPages || 1), maxPages);
  const total = first.pagination?.total ?? first.data.length;
  const all = [...first.data];

  if (totalPages > 1) {
    const concurrency = 4;
    for (let page = 2; page <= totalPages; page += concurrency) {
      const batch: Promise<RemoteListResponse<T> | null>[] = [];
      for (let i = 0; i < concurrency && page + i <= totalPages; i++) {
        batch.push(
          fetchJson<RemoteListResponse<T>>(endpointPath, {
            ...extraParams,
            page: page + i,
            limit: 100,
          })
        );
      }
      const results = await Promise.all(batch);
      for (const r of results) {
        if (r && Array.isArray(r.data)) all.push(...r.data);
      }
    }
  }

  return { items: all, total };
}

/** Fetches all active categories (160+ -> 2 paginated calls at limit=100, cached). */
export async function fetchRemoteCategories(): Promise<CategoryMeta[] | null> {
  const res = await fetchAllPaginated<RemoteCategory>('/api/v1/categories', 10);
  if (!res) return null;

  const bySlug = new Map<string, CategoryMeta>();
  for (const raw of res.items) {
    const cat = normalizeRemoteCategory(raw);
    if (!cat) continue;
    const existing = bySlug.get(cat.slug);
    if (!existing || cat.count > existing.count) {
      bySlug.set(cat.slug, cat);
    }
  }
  const categoryPairs = Array.from(bySlug.values()).map((c) => ({ id: c.slug, slug: c.slug }));
  recordCategorySlugs(categoryPairs);

  return Array.from(bySlug.values());
}

/** Fetches active brands page directly (scalable for 18,000+ brands, cached). */
export async function fetchRemoteBrandsPage(options: {
  page?: number;
  limit?: number;
  q?: string;
} = {}): Promise<BrandsResponse | null> {
  const page = Math.max(1, Math.trunc(options.page || 1));
  const limit = Math.min(100, Math.max(1, Math.trunc(options.limit || 48)));
  const res = await fetchJson<RemoteListResponse<RemoteBrand>>('/api/v1/brands', {
    page,
    limit,
    q: options.q?.trim() || undefined,
  });
  if (!res || !Array.isArray(res.data)) return null;

  const items: BrandMeta[] = [];
  for (const raw of res.data) {
    const brand = normalizeRemoteBrand(raw);
    if (brand) items.push(brand);
  }

  const total = res.pagination?.total ?? items.length;
  const totalPages = res.pagination?.totalPages ?? Math.max(1, Math.ceil(total / limit));

  recordBrandSlugs(items.map((b) => ({ id: b.slug, slug: b.slug })));

  return {
    items,
    total,
    page: res.pagination?.page ?? page,
    limit: res.pagination?.limit ?? limit,
    totalPages: Math.max(1, totalPages),
  };
}

/** Fetches the first page of active brands (fast, never downloads all 18k+ brands). */
export async function fetchRemoteBrands(): Promise<BrandMeta[] | null> {
  const res = await fetchRemoteBrandsPage({ page: 1, limit: 100 });
  if (!res) return null;
  return res.items;
}

/** Fast parallel count probe (3 tiny `limit=1` requests, cached). */
export async function fetchRemoteTotals(): Promise<{
  totalProducts: number | null;
  totalCategories: number | null;
  totalBrands: number | null;
}> {
  const [p, c, b] = await Promise.all([
    fetchJson<RemoteListResponse<RemoteProduct>>('/api/v1/products', { page: 1, limit: 1 }),
    fetchJson<RemoteListResponse<RemoteCategory>>('/api/v1/categories', { page: 1, limit: 1 }),
    fetchJson<RemoteListResponse<RemoteBrand>>('/api/v1/brands', { page: 1, limit: 1 }),
  ]);
  return {
    totalProducts: typeof p?.pagination?.total === 'number' ? p.pagination.total : null,
    totalCategories: typeof c?.pagination?.total === 'number' ? c.pagination.total : null,
    totalBrands: typeof b?.pagination?.total === 'number' ? b.pagination.total : null,
  };
}

/** Fetches a single product by slug or ID from `/api/v1/products/{idOrSlug}`. */
export async function fetchRemoteProductBySlug(slugOrId: string): Promise<PartItem | null> {
  const clean = encodeURIComponent(slugOrId.trim());
  if (!clean) return null;
  const raw = await fetchJson<RemoteProduct | { data?: RemoteProduct }>(`/api/v1/products/${clean}`);
  if (!raw) return null;
  const productObj = 'data' in raw && raw.data ? raw.data : (raw as RemoteProduct);
  if (!productObj || (!productObj.partNumber && !productObj.id && !productObj.slug)) return null;
  const item = normalizeRemoteProduct(productObj);
  recordProductSlugs([{ id: item.id, slug: item.slug }]);
  return item;
}

/**
 * Fetches paginated products from `/api/v1/products`.
 *
 * Includes tag-based category fallback: if a category query returns 0 primary products,
 * we query by keyword/slug so products mapped through `tags` are still returned.
 */
export async function fetchRemoteProducts(options: {
  q?: string;
  category?: string;
  brand?: string;
  page?: number;
  limit?: number;
}): Promise<ProductsResponse | null> {
  const page = Math.max(1, Math.trunc(options.page || 1));
  const limit = Math.min(100, Math.max(1, Math.trunc(options.limit || 50)));

  // Use a tighter timeout for category-filtered queries so slow upstream scans
  // fail over quickly to the local 20k fallback store instead of blocking SSR.
  const res = await fetchJson<RemoteListResponse<RemoteProduct>>(
    '/api/v1/products',
    {
      page,
      limit,
      q: options.q?.trim() || undefined,
      category: options.category?.trim() || undefined,
      brand: options.brand?.trim() || undefined,
    },
    options.category ? 3500 : undefined
  );

  if (!res || !Array.isArray(res.data)) return null;

  let items = res.data.map(normalizeRemoteProduct);
  let total = res.pagination?.total ?? items.length;
  let totalPages = res.pagination?.totalPages ?? Math.max(1, Math.ceil(total / limit));

  // Tag-based category mapping fallback when a category has no primary products.
  if (items.length === 0 && options.category && !options.q) {
    const tagTerm = options.category.replace(/-/g, ' ').trim();
    const tagRes = await fetchJson<RemoteListResponse<RemoteProduct>>('/api/v1/products', {
      page,
      limit,
      q: tagTerm,
      brand: options.brand?.trim() || undefined,
    });
    if (tagRes && Array.isArray(tagRes.data) && tagRes.data.length > 0) {
      items = tagRes.data.map(normalizeRemoteProduct);
      total = tagRes.pagination?.total ?? items.length;
      totalPages = tagRes.pagination?.totalPages ?? Math.max(1, Math.ceil(total / limit));
    }
  }

  recordProductSlugs(items.map((item) => ({ id: item.id, slug: item.slug })));

  return {
    items,
    total,
    page: res.pagination?.page ?? page,
    limit: res.pagination?.limit ?? limit,
    totalPages: Math.max(1, totalPages),
  };
}
