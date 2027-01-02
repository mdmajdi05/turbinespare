import fs from 'fs';
import path from 'path';
import type {
  BrandGroupMeta,
  BrandMeta,
  CatalogMetaResponse,
  CategoryMeta,
  NavCatalogData,
  PartItem,
  ProductsResponse,
} from '@/types/catalog';
import { CATEGORY_SUBTYPES, CURATED_PARTS_SEED } from '@/lib/catalog/product-content';
import { BRAND_SECTOR_DESCRIPTIONS } from '@/lib/catalog/brand-content';
import { buildProductSlug, toSlug } from './slugs';
import {
  getAllowedBrands,
  getAllowedCategories,
  isBrandAllowed,
  isCategoryAllowed,
  isProductAllowed,
} from './allowlist';

interface RawProduct {
  name?: string;
  title?: string;
  part: string;
  brand: string;
  category: string;
  categorySlug?: string;
  tags?: string[];
  url?: string;
  keywords?: string;
  description?: string;
}

interface RawBrand {
  name: string;
  count: number;
  group: string;
  categories: string[];
  description?: string;
}

interface IndexedProduct extends PartItem {
  searchLower: string;
  partLower: string;
  oemLower: string;
  catLower: string;
  slugLower: string;
  tagSet: Set<string>;
}

interface UnifiedCatalogStore {
  products: IndexedProduct[];
  bySlug: Map<string, IndexedProduct>;
  byLegacyUrl: Map<string, IndexedProduct>;
  byId: Map<string, IndexedProduct>;
  categories: CategoryMeta[];
  categoryBySlug: Map<string, CategoryMeta>;
  categoryByName: Map<string, CategoryMeta>;
  brands: BrandMeta[];
  brandBySlug: Map<string, BrandMeta>;
  brandByName: Map<string, BrandMeta>;
  groups: BrandGroupMeta[];
  totalProducts: number;
  featuredTotal: number;
  navData: NavCatalogData;
}

declare global {
  var __turbineUnifiedCatalogStore: UnifiedCatalogStore | undefined;
  var __turbineUnifiedCatalogStoreSignature: string | undefined;
}

function getStore(): UnifiedCatalogStore {
  const dataDir = path.join(process.cwd(), 'public', 'data');
  const navFilePath = path.join(dataDir, 'nav.json');
  const brandsFilePath = path.join(dataDir, 'brands.json');
  const productsFilePath = path.join(dataDir, 'products.json');
  const legacyFilePath = path.join(dataDir, 'legacy-catalog.json');
  const dataSignature = [navFilePath, brandsFilePath, productsFilePath, legacyFilePath]
    .map((filePath) => {
      const { mtimeMs, size } = fs.statSync(/* turbopackIgnore: true */ filePath);
      return `${mtimeMs}:${size}`;
    })
    .join('|');

  if (
    globalThis.__turbineUnifiedCatalogStore &&
    globalThis.__turbineUnifiedCatalogStoreSignature === dataSignature
  ) {
    return globalThis.__turbineUnifiedCatalogStore;
  }

  const rawProducts: RawProduct[] = JSON.parse(fs.readFileSync(productsFilePath, 'utf8'));
  const rawLegacy: RawProduct[] = JSON.parse(fs.readFileSync(legacyFilePath, 'utf8'));
  const rawBrands: RawBrand[] = JSON.parse(fs.readFileSync(brandsFilePath, 'utf8'));
  const rawNav: NavCatalogData = JSON.parse(fs.readFileSync(navFilePath, 'utf8'));

  const catSlugByName = new Map<string, string>();
  for (const c of rawNav.categories) {
    catSlugByName.set(c.name.toLowerCase(), c.slug);
    catSlugByName.set(c.short.toLowerCase(), c.slug);
  }

  const products: IndexedProduct[] = [];
  const bySlug = new Map<string, IndexedProduct>();
  const byLegacyUrl = new Map<string, IndexedProduct>();
  const byId = new Map<string, IndexedProduct>();
  const seenKeys = new Set<string>();

  const addItem = (item: {
    part: string;
    title: string;
    oem: string;
    cat: string;
    catSlug?: string;
    tags?: string[];
    description: string;
    keywords?: string;
    legacyUrl?: string;
    source: 'curated' | 'featured' | 'legacy';
  }) => {
    const key = `${item.oem.toLowerCase()}::${item.part.toLowerCase()}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);

    const brandSlug = toSlug(item.oem);
    const catSlug = (item.catSlug || catSlugByName.get(item.cat.toLowerCase()) || toSlug(item.cat)).toLowerCase();

    let candidateSlug = buildProductSlug(item.oem, item.part, item.legacyUrl);
    if (bySlug.has(candidateSlug.toLowerCase())) {
      candidateSlug = `${candidateSlug}-${products.length}`;
    }

    const cleanTitle = item.title.replace(/AGO Aviation/gi, 'TurbineSpare');
    const cleanDescription = item.description.replace(/AGO Aviation/gi, 'TurbineSpare');
    const cleanKeywords = (item.keywords || '').replace(/AGO Aviation/gi, 'TurbineSpare');

    const tags = Array.isArray(item.tags)
      ? item.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
      : [];
    const tagSet = new Set<string>(tags);
    if (catSlug) tagSet.add(catSlug);
    // Also map slugified tokens from keywords so products without explicit tags still map cleanly.
    if (cleanKeywords) {
      for (const token of cleanKeywords.toLowerCase().split(/[\s,;]+/)) {
        if (token.length >= 2 && /^[a-z0-9-]+$/.test(token)) {
          tagSet.add(token);
        }
      }
    }

    const id = `${item.oem}-${item.part}-${products.length}`;
    const searchLower =
      `${item.part} ${cleanTitle} ${item.oem} ${item.cat} ${cleanDescription} ${cleanKeywords} ${tags.join(' ')}`.toLowerCase();

    const indexed: IndexedProduct = {
      id,
      slug: candidateSlug,
      legacyUrl: item.legacyUrl,
      part: item.part,
      title: cleanTitle,
      oem: item.oem,
      brandSlug,
      cat: item.cat,
      catSlug,
      description: cleanDescription,
      keywords: cleanKeywords,
      tags,
      categorySlugs: Array.from(tagSet),
      source: item.source,
      searchLower,
      partLower: item.part.toLowerCase(),
      oemLower: item.oem.toLowerCase(),
      catLower: item.cat.toLowerCase(),
      slugLower: candidateSlug.toLowerCase(),
      tagSet,
    };

    products.push(indexed);
    bySlug.set(indexed.slugLower, indexed);
    byId.set(indexed.id, indexed);
    if (item.legacyUrl) {
      byLegacyUrl.set(item.legacyUrl.toLowerCase(), indexed);
    }
  };

  for (const c of CURATED_PARTS_SEED) {
    addItem({
      part: c.part,
      title: c.title,
      oem: c.oem,
      cat: c.cat,
      description: c.description,
      keywords: c.keywords,
      source: 'curated',
    });
  }

  for (const p of rawProducts) {
    addItem({
      part: p.part || p.name || 'UNKNOWN',
      title: p.title || p.name || p.part || 'Industrial Spare Part',
      oem: p.brand || 'OEM',
      cat: p.category || 'Turbine Parts',
      catSlug: p.categorySlug,
      tags: p.tags,
      description:
        p.description ||
        `${p.title || p.part} supplied by TurbineSpare for ${p.brand} (${p.category}) industrial and turbine applications.`,
      keywords: p.keywords || '',
      legacyUrl: p.url,
      source: 'featured',
    });
  }

  for (const p of rawLegacy) {
    addItem({
      part: p.part || p.name || 'UNKNOWN',
      title: p.title || p.name || p.part || 'Industrial Spare Part',
      oem: p.brand || 'OEM',
      cat: p.category || 'Turbine Parts',
      catSlug: p.categorySlug,
      tags: p.tags,
      description:
        p.description ||
        `${p.title || p.part} — ${p.brand} ${p.category} component indexed by part number for quotation enquiry.`,
      keywords: p.keywords || '',
      legacyUrl: p.url,
      source: 'legacy',
    });
  }

  const liveCatCounts = new Map<string, { name: string; count: number }>();
  const liveBrandCounts = new Map<string, { name: string; count: number; categories: Set<string> }>();
  for (const item of products) {
    const categoryKey = item.cat.toLowerCase();
    const category = liveCatCounts.get(categoryKey) || { name: item.cat, count: 0 };
    category.count += 1;
    liveCatCounts.set(categoryKey, category);

    const brandKey = item.oem.toLowerCase();
    const brand = liveBrandCounts.get(brandKey) || {
      name: item.oem,
      count: 0,
      categories: new Set<string>(),
    };
    brand.count += 1;
    brand.categories.add(item.cat);
    liveBrandCounts.set(brandKey, brand);
  }

  const categoriesByName = new Map<string, CategoryMeta>();
  for (const category of rawNav.categories) {
    const liveCategory = liveCatCounts.get(category.name.toLowerCase());
    categoriesByName.set(category.name.toLowerCase(), {
      name: category.name,
      short: category.short,
      slug: category.slug,
      legacyPage: category.page,
      description: category.description,
      count: liveCategory?.count || category.count,
      featuredCount: category.count,
      subTypes: CATEGORY_SUBTYPES[category.slug] || [],
    });
  }
  for (const [key, category] of liveCatCounts) {
    if (categoriesByName.has(key)) continue;
    const slug = toSlug(category.name);
    categoriesByName.set(key, {
      name: category.name,
      short: category.name,
      slug,
      description: `Browse indexed ${category.name.toLowerCase()} spare-part references.`,
      count: category.count,
      subTypes: CATEGORY_SUBTYPES[slug] || [],
    });
  }
  const categories = Array.from(categoriesByName.values());

  const categoryBySlug = new Map<string, CategoryMeta>();
  const categoryByName = new Map<string, CategoryMeta>();
  for (const cat of categories) {
    categoryBySlug.set(cat.slug.toLowerCase(), cat);
    categoryByName.set(cat.name.toLowerCase(), cat);
  }

  const navBrandByName = new Map<string, (typeof rawNav.brands)[number]>();
  for (const nb of rawNav.brands || []) {
    navBrandByName.set(nb.name.toLowerCase(), nb);
  }

  const brandsByName = new Map<
    string,
    { name: string; raw?: RawBrand; nav?: (typeof rawNav.brands)[number] }
  >();
  for (const brand of rawBrands) {
    brandsByName.set(brand.name.toLowerCase(), {
      name: brand.name,
      raw: brand,
      nav: navBrandByName.get(brand.name.toLowerCase()),
    });
  }
  for (const navBrand of rawNav.brands || []) {
    if (!brandsByName.has(navBrand.name.toLowerCase())) {
      brandsByName.set(navBrand.name.toLowerCase(), { name: navBrand.name, nav: navBrand });
    }
  }
  for (const [key, liveBrand] of liveBrandCounts) {
    if (!brandsByName.has(key)) {
      brandsByName.set(key, { name: liveBrand.name });
    }
  }

  const brands: BrandMeta[] = Array.from(brandsByName, ([key, entry]) => {
    const { raw, nav } = entry;
    const liveBrand = liveBrandCounts.get(key);
    const count = liveBrand?.count ?? nav?.count ?? raw?.count ?? 0;
    return {
      name: entry.name,
      slug: toSlug(entry.name),
      count,
      listedCount: raw?.count ?? count,
      featuredCount: nav?.count,
      group: nav?.group || raw?.group || 'Other',
      categories:
        raw?.categories.length
          ? raw.categories
          : nav?.categories.length
            ? nav.categories
            : Array.from(liveBrand?.categories || []),
      description: (raw?.description || `${entry.name} industrial & gas turbine components supplied by TurbineSpare.`)
        .replace(/AGO Aviation/gi, 'TurbineSpare'),
    };
  });

  const brandBySlug = new Map<string, BrandMeta>();
  const brandByName = new Map<string, BrandMeta>();
  for (const brand of brands) {
    brandBySlug.set(brand.slug.toLowerCase(), brand);
    brandByName.set(brand.name.toLowerCase(), brand);
  }

  const groupMetaMap = new Map<string, BrandGroupMeta>();
  for (const navGroup of rawNav.groups || []) {
    groupMetaMap.set(navGroup.name, {
      name: navGroup.name,
      description: navGroup.description || BRAND_SECTOR_DESCRIPTIONS[navGroup.name] || '',
      brands: [],
    });
  }

  for (const b of brands) {
    if (!groupMetaMap.has(b.group)) {
      groupMetaMap.set(b.group, {
        name: b.group,
        description: BRAND_SECTOR_DESCRIPTIONS[b.group] || '',
        brands: [],
      });
    }
    groupMetaMap.get(b.group)!.brands.push(b);
  }

  const store: UnifiedCatalogStore = {
    products,
    bySlug,
    byLegacyUrl,
    byId,
    categories,
    categoryBySlug,
    categoryByName,
    brands,
    brandBySlug,
    brandByName,
    groups: Array.from(groupMetaMap.values()).filter((g) => g.brands.length > 0),
    totalProducts: products.length,
    featuredTotal: rawNav.total,
    navData: rawNav,
  };

  globalThis.__turbineUnifiedCatalogStore = store;
  globalThis.__turbineUnifiedCatalogStoreSignature = dataSignature;
  return store;
}

function toPublicPart(p: IndexedProduct): PartItem {
  return {
    id: p.id,
    slug: p.slug,
    legacyUrl: p.legacyUrl,
    part: p.part,
    title: p.title,
    oem: p.oem,
    brandSlug: p.brandSlug,
    cat: p.cat,
    catSlug: p.catSlug,
    description: p.description,
    keywords: p.keywords,
    tags: p.tags,
    categorySlugs: p.categorySlugs,
    source: p.source,
  };
}

export function getCatalogMeta(): CatalogMetaResponse {
  const store = getStore();
  const catAllow = getAllowedCategories();
  const brandAllow = getAllowedBrands();

  const categories = store.categories.filter((c) => isCategoryAllowed(c.slug, c.name, catAllow));
  const brands = store.brands.filter((b) => isBrandAllowed(b.slug, b.name, brandAllow));
  const allowedBrandSlugs = new Set(brands.map((b) => b.slug.toLowerCase()));

  const groups = store.groups
    .map((g) => ({
      ...g,
      brands: g.brands.filter((b) => allowedBrandSlugs.has(b.slug.toLowerCase())),
    }))
    .filter((g) => g.brands.length > 0);

  return {
    totalProducts: store.totalProducts,
    featuredTotal: store.featuredTotal,
    categories,
    brands,
    groups,
  };
}

export function getNavData(): NavCatalogData {
  return getStore().navData;
}

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return getStore().categoryBySlug.get(slug.trim().toLowerCase());
}

export function getBrandBySlug(slug: string): BrandMeta | undefined {
  return getStore().brandBySlug.get(slug.trim().toLowerCase());
}

export function getProductBySlugOrPart(slugOrId: string): PartItem | undefined {
  const store = getStore();
  const decoded = decodeURIComponent(slugOrId).trim();
  const lower = decoded.toLowerCase();

  const direct =
    store.bySlug.get(lower) ||
    store.bySlug.get(lower.endsWith('.html') ? lower.slice(0, -5) : lower) ||
    store.byId.get(decoded) ||
    store.byLegacyUrl.get(lower);
  if (direct) return toPublicPart(direct);

  const byExactPart = store.products.find((p) => p.partLower === lower);
  return byExactPart ? toPublicPart(byExactPart) : undefined;
}

export function getRelatedProducts(part: PartItem, limit = 6): PartItem[] {
  const store = getStore();
  const related: PartItem[] = [];
  const sameOemAndCat = store.products.filter(
    (p) => p.id !== part.id && p.oemLower === part.oem.toLowerCase() && p.catLower === part.cat.toLowerCase()
  );
  for (const item of sameOemAndCat) {
    if (related.length >= limit) break;
    related.push(toPublicPart(item));
  }
  if (related.length < limit) {
    for (const item of store.products) {
      if (related.length >= limit) break;
      if (item.id === part.id) continue;
      if (item.oemLower === part.oem.toLowerCase() && !related.some((r) => r.id === item.id)) {
        related.push(toPublicPart(item));
      }
    }
  }
  return related;
}

export function resolveLegacyProductRedirect(filename: string): string | null {
  const store = getStore();
  const clean = filename.replace(/^\/+/, '').toLowerCase();
  const byUrl = store.byLegacyUrl.get(clean);
  if (byUrl) return `/products/${encodeURIComponent(byUrl.slug)}`;
  const noHtml = clean.endsWith('.html') ? clean.slice(0, -5) : clean;
  const bySlug = store.bySlug.get(noHtml);
  if (bySlug) return `/products/${encodeURIComponent(bySlug.slug)}`;
  return null;
}

export function getProductSlugChunk(chunkIndex: number, chunkSize = 1000): PartItem[] {
  const store = getStore();
  const start = Math.max(0, chunkIndex) * chunkSize;
  return store.products.slice(start, start + chunkSize).map(toPublicPart);
}

export function queryCatalogProducts(options: {
  q?: string;
  categories?: string[];
  brands?: string[];
  typeKeywords?: string[];
  startsWith?: string;
  page?: number;
  limit?: number;
}): ProductsResponse {
  const store = getStore();

  const qRaw = (options.q || '').trim().toLowerCase().slice(0, 160);
  const catsRaw = (options.categories || [])
    .slice(0, 20)
    .map((s) => s.trim().toLowerCase().slice(0, 80))
    .filter(Boolean);
  const brandsRaw = (options.brands || [])
    .slice(0, 20)
    .map((s) => s.trim().toLowerCase().slice(0, 80))
    .filter(Boolean);
  const typeKwRaw = (options.typeKeywords || [])
    .slice(0, 20)
    .map((s) => s.trim().toLowerCase().slice(0, 60))
    .filter(Boolean);
  const startsRaw = (options.startsWith || '').trim().toLowerCase().slice(0, 8);

  const rawPage = Number.isFinite(options.page) ? Math.trunc(options.page as number) : 1;
  const rawLimit = Number.isFinite(options.limit) ? Math.trunc(options.limit as number) : 50;
  const page = Math.max(1, rawPage);
  const limit = Math.min(60, Math.max(1, rawLimit));

  const queryTokens = qRaw ? qRaw.split(/\s+/).filter(Boolean).slice(0, 12) : [];
  const catSet = catsRaw.length > 0 ? new Set(catsRaw) : null;
  const brandSet = brandsRaw.length > 0 ? new Set(brandsRaw) : null;

  const catAllow = getAllowedCategories();
  const brandAllow = getAllowedBrands();

  const matched: IndexedProduct[] = [];
  for (let i = 0; i < store.products.length; i++) {
    const item = store.products[i];
    // Dynamically respect src/data/categories.js and src/data/brands.js allowlists.
    if (!isProductAllowed(item, catAllow, brandAllow)) continue;

    if (catSet) {
      let catHit = catSet.has(item.catLower) || catSet.has(item.catSlug);
      if (!catHit) {
        // Fallback: map product to category using its tags/slugs.
        for (const c of catSet) {
          if (item.tagSet.has(c) || item.tagSet.has(toSlug(c))) {
            catHit = true;
            break;
          }
        }
      }
      if (!catHit) continue;
    }
    if (brandSet && !brandSet.has(item.oemLower) && !brandSet.has(item.brandSlug)) continue;

    if (startsRaw) {
      if (startsRaw === '0-9') {
        if (!/^[0-9]/.test(item.partLower)) continue;
      } else if (!item.partLower.startsWith(startsRaw)) {
        continue;
      }
    }

    if (typeKwRaw.length > 0) {
      let typeHit = false;
      for (let k = 0; k < typeKwRaw.length; k++) {
        if (item.searchLower.includes(typeKwRaw[k])) {
          typeHit = true;
          break;
        }
      }
      if (!typeHit) continue;
    }

    if (queryTokens.length > 0) {
      let allMatch = true;
      for (let t = 0; t < queryTokens.length; t++) {
        if (!item.searchLower.includes(queryTokens[t])) {
          allMatch = false;
          break;
        }
      }
      if (!allMatch) continue;
    }

    matched.push(item);
  }

  if (qRaw) {
    matched.sort((a, b) => {
      const aExact = a.partLower === qRaw ? 2 : a.partLower.startsWith(qRaw) ? 1 : 0;
      const bExact = b.partLower === qRaw ? 2 : b.partLower.startsWith(qRaw) ? 1 : 0;
      return bExact - aExact;
    });
  }

  const total = matched.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;

  return {
    items: matched.slice(start, start + limit).map(toPublicPart),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}
