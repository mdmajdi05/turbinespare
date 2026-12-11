export function toSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildProductSlug(oem: string, part: string, legacyUrl?: string): string {
  if (legacyUrl && legacyUrl.endsWith('.html')) {
    return legacyUrl.slice(0, -5);
  }
  const combined = `${oem} ${part}`
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return combined || 'spare-part';
}

const STATIC_LEGACY_MAP: Record<string, string> = {
  'index.html': '/',
  'home.html': '/',
  'products.html': '/products',
  'categories.html': '/categories',
  'brands.html': '/brands',
  'platforms.html': '/platforms',
  'about.html': '/about',
  'about-us.html': '/about',
  'contact.html': '/contact',
  'contact-us.html': '/contact',
  'services.html': '/services',
  'blog.html': '/blog',
  'part-numbers.html': '/part-numbers',
  'disclaimer.html': '/disclaimer',
  'privacy.html': '/privacy',
  'privacy-policy.html': '/privacy',
  'terms.html': '/terms',
  'terms-and-conditions.html': '/terms',
  'thank-you.html': '/thank-you',
};

const SAFE_SLUG_RE = /^[a-z0-9-]+$/;

export function resolveStaticLegacyPath(segments: string[]): string | null {
  const joined = segments.join('/').toLowerCase().replace(/^\/+/, '');
  if (!joined || joined.length > 200) return null;
  if (STATIC_LEGACY_MAP[joined]) {
    return STATIC_LEGACY_MAP[joined];
  }
  if (joined.startsWith('category-') && joined.endsWith('.html')) {
    const slug = joined.slice('category-'.length, -'.html'.length);
    return SAFE_SLUG_RE.test(slug) ? `/categories/${slug}` : null;
  }
  if (joined.startsWith('brand-') && joined.endsWith('.html')) {
    const slug = joined.slice('brand-'.length, -'.html'.length);
    return SAFE_SLUG_RE.test(slug) ? `/brands/${slug}` : null;
  }
  return null;
}
