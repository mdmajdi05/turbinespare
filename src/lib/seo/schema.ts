import { sanitizeHttpBaseUrl } from '@/lib/security/sanitize';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface ListItem {
  name: string;
  path: string;
  description?: string;
}

/** Returns the canonical public origin used in structured-data URLs. */
export function getCanonicalSiteUrl(): string {
  return sanitizeHttpBaseUrl(process.env.APP_URL, 'https://turbinespare.com');
}

/** Creates a Schema.org BreadcrumbList using canonical absolute URLs. */
export function createBreadcrumbSchema(items: BreadcrumbItem[]) {
  const baseUrl = getCanonicalSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: new URL(item.path, baseUrl).toString(),
    })),
  };
}

/** Creates an ItemList from catalogue entries currently shown to the visitor. */
export function createItemListSchema(name: string, items: ListItem[]) {
  const baseUrl = getCanonicalSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Thing',
        name: item.name,
        url: new URL(item.path, baseUrl).toString(),
        ...(item.description ? { description: item.description } : {}),
      },
    })),
  };
}
