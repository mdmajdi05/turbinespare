const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

/**
 * Serializes JSON-LD safely for embedding inside <script type="application/ld+json">.
 * Escapes HTML/script breakout characters and Unicode line separators.
 */
export function serializeSafeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * Escapes special XML characters in sitemap <loc> entries and attributes.
 */
export function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Ensures redirect paths resolve strictly within this application origin
 * (single leading slash, no protocol-relative //, no backslashes or traversal).
 */
export function sanitizeInternalRedirectPath(candidate: string | null | undefined): string | null {
  if (!candidate) return null;
  const cleaned = candidate.replace(CONTROL_CHARS_RE, '').trim();
  if (!cleaned || cleaned.length > 512) return null;
  if (!cleaned.startsWith('/') || cleaned.startsWith('//') || cleaned.includes('\\')) {
    return null;
  }
  const pathOnly = cleaned.split(/[?#]/)[0] || '';
  if (pathOnly.split('/').some((seg) => seg === '..')) {
    return null;
  }
  return cleaned;
}

/**
 * Validates HTTP(S) base URLs used for sitemaps or metadata links.
 */
export function sanitizeHttpBaseUrl(rawUrl: string | undefined, fallback: string): string {
  if (!rawUrl) return fallback;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return fallback;
    }
    return parsed.origin;
  } catch {
    return fallback;
  }
}

/**
 * Parses and clamps positive integers from untrusted query/path parameters.
 */
export function parseBoundedInt(
  raw: string | number | undefined | null,
  fallback: number,
  min: number,
  max: number
): number {
  const num = typeof raw === 'number' ? raw : Number.parseInt(String(raw ?? ''), 10);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(num)));
}

/**
 * Normalizes untrusted query strings and prevents oversized token scans.
 */
export function sanitizeSearchText(raw: string | null | undefined, maxLength = 160): string {
  if (!raw) return '';
  return raw.replace(CONTROL_CHARS_RE, ' ').trim().slice(0, maxLength);
}

/**
 * Normalizes a comma-separated query filter into a bounded array of clean strings.
 */
export function sanitizeFilterList(
  raw: string | string[] | null | undefined,
  maxItems = 20,
  maxItemLength = 80
): string[] {
  const items = Array.isArray(raw) ? raw : String(raw || '').split(',');
  const result: string[] = [];
  for (const entry of items) {
    const clean = entry.replace(CONTROL_CHARS_RE, ' ').trim().slice(0, maxItemLength);
    if (clean) result.push(clean);
    if (result.length >= maxItems) break;
  }
  return result;
}
