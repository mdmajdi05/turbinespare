import fs from 'fs';
import path from 'path';
import { toSlug } from './slugs';

export interface AllowlistEntry {
  name: string;
  slug: string;
}

export interface AllowlistSet {
  list: AllowlistEntry[];
  slugs: Set<string>;
  names: Set<string>;
  signature: string;
}

interface AllowlistCache {
  categories?: AllowlistSet;
  brands?: AllowlistSet;
}

declare global {
  var __turbineAllowlistCache: AllowlistCache | undefined;
}

function getCache(): AllowlistCache {
  if (!globalThis.__turbineAllowlistCache) {
    globalThis.__turbineAllowlistCache = {};
  }
  return globalThis.__turbineAllowlistCache;
}

/**
 * Parses a JS module exporting an array of `{ name, slug }` objects (e.g. `export const categories = [...]`).
 * Supports single-line/multi-line comments and trailing commas so manual edits in `.js` files never crash parsing.
 */
function parseExportedArray(source: string): AllowlistEntry[] {
  const start = source.indexOf('[');
  const end = source.lastIndexOf(']');
  if (start === -1 || end === -1 || end <= start) return [];

  let body = source.slice(start, end + 1);
  // Strip single-line comments outside strings and trailing commas before ] or }.
  body = body
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1')
    .replace(/,\s*([}\]])/g, '$1');

  try {
    const parsed = JSON.parse(body);
    if (!Array.isArray(parsed)) return [];
    const out: AllowlistEntry[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const name = typeof entry.name === 'string' ? entry.name.trim() : '';
      const slugRaw = typeof entry.slug === 'string' ? entry.slug.trim() : '';
      const slug = (slugRaw || toSlug(name)).toLowerCase();
      if (!name && !slug) continue;
      out.push({ name: name || slug, slug });
    }
    return out;
  } catch {
    // Fallback regex extractor for loosely-formatted JS object literals.
    const out: AllowlistEntry[] = [];
    const objectRegex = /\{[^}]*\}/g;
    let match: RegExpExecArray | null;
    while ((match = objectRegex.exec(body)) !== null) {
      const chunk = match[0];
      const nameMatch = chunk.match(/["']?name["']?\s*:\s*["']([^"']+)["']/);
      const slugMatch = chunk.match(/["']?slug["']?\s*:\s*["']([^"']+)["']/);
      const name = nameMatch?.[1]?.trim() || '';
      const slug = (slugMatch?.[1]?.trim() || toSlug(name)).toLowerCase();
      if (!name && !slug) continue;
      out.push({ name: name || slug, slug });
    }
    return out;
  }
}

function loadAllowlistFile(fileName: 'categories.js' | 'brands.js', key: 'categories' | 'brands'): AllowlistSet {
  const filePath = path.join(process.cwd(), 'src', 'data', fileName);
  const cache = getCache();

  let signature = 'missing';
  try {
    const stat = fs.statSync(/* turbopackIgnore: true */ filePath);
    signature = `${stat.mtimeMs}:${stat.size}`;
  } catch {
    // File missing or unreadable: return empty set without crashing.
    return { list: [], slugs: new Set(), names: new Set(), signature };
  }

  const cached = cache[key];
  if (cached && cached.signature === signature) {
    return cached;
  }

  let list: AllowlistEntry[] = [];
  try {
    const source = fs.readFileSync(/* turbopackIgnore: true */ filePath, 'utf8');
    list = parseExportedArray(source);
  } catch {
    list = [];
  }

  const slugs = new Set<string>();
  const names = new Set<string>();
  for (const item of list) {
    if (item.slug) slugs.add(item.slug.toLowerCase());
    if (item.name) names.add(item.name.toLowerCase());
  }

  const next: AllowlistSet = { list, slugs, names, signature };
  cache[key] = next;
  return next;
}

/** Dynamically loads the category allowlist from `src/data/categories.js` (hot-reloaded via mtime/size). */
export function getAllowedCategories(): AllowlistSet {
  return loadAllowlistFile('categories.js', 'categories');
}

/** Dynamically loads the brand allowlist from `src/data/brands.js` (hot-reloaded via mtime/size). */
export function getAllowedBrands(): AllowlistSet {
  return loadAllowlistFile('brands.js', 'brands');
}

export function isCategoryAllowed(slug?: string, name?: string, allow?: AllowlistSet): boolean {
  const set = allow ?? getAllowedCategories();
  if (set.slugs.size === 0 && set.names.size === 0) return true;
  const s = (slug || '').trim().toLowerCase();
  const n = (name || '').trim().toLowerCase();
  if (s && set.slugs.has(s)) return true;
  if (n && set.names.has(n)) return true;
  if (n && set.slugs.has(toSlug(n))) return true;
  return false;
}

export function isBrandAllowed(slug?: string, name?: string, allow?: AllowlistSet): boolean {
  const set = allow ?? getAllowedBrands();
  if (set.slugs.size === 0 && set.names.size === 0) return true;
  const s = (slug || '').trim().toLowerCase();
  const n = (name || '').trim().toLowerCase();
  if (s && set.slugs.has(s)) return true;
  if (n && set.names.has(n)) return true;
  if (n && set.slugs.has(toSlug(n))) return true;
  return false;
}

/** Returns true if the product matches at least one allowed category (primary, linked, or tag) and brand. */
export function isProductAllowed(
  product: {
    cat?: string;
    catSlug?: string;
    oem?: string;
    brandSlug?: string;
    tags?: string[];
  },
  catAllow?: AllowlistSet,
  brandAllow?: AllowlistSet
): boolean {
  const cats = catAllow ?? getAllowedCategories();
  const brands = brandAllow ?? getAllowedBrands();

  const brandOk = isBrandAllowed(product.brandSlug, product.oem, brands);
  if (!brandOk) return false;

  if (isCategoryAllowed(product.catSlug, product.cat, cats)) return true;
  if (Array.isArray(product.tags)) {
    for (const tag of product.tags) {
      if (isCategoryAllowed(tag, undefined, cats)) return true;
    }
  }
  return false;
}
