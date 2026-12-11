import catalogContent from '@/data/catalog-content.json';
import type { CategorySubType, PartItem, PlatformItem, ServiceOffering } from '@/types/catalog';

/** Product, category, platform and service content remains editable in catalog-content.json. */
export const IMAGES = catalogContent.IMAGES;
export const FEATURED_CATEGORY_NAMES = catalogContent.FEATURED_CATEGORY_NAMES as string[];
export const CATEGORY_IMAGE_MAP = catalogContent.CATEGORY_IMAGE_MAP as Record<string, string>;
export const CATEGORY_SHORT_TAGS = catalogContent.CATEGORY_SHORT_TAGS as Record<string, string>;
export const CATEGORY_SUBTYPES = catalogContent.CATEGORY_SUBTYPES as Record<string, CategorySubType[]>;
export const CURATED_PARTS_SEED = catalogContent.CURATED_PARTS_SEED as Omit<PartItem, 'id' | 'slug' | 'brandSlug' | 'catSlug'>[];
export const PLATFORMS = catalogContent.PLATFORMS as PlatformItem[];
export const SERVICE_OFFERINGS = catalogContent.SERVICE_OFFERINGS as ServiceOffering[];

export function getCategoryImage(category: string): string {
  return CATEGORY_IMAGE_MAP[category] || IMAGES.turbineBlades;
}

export function getCategoryShortTag(category: string): string {
  return CATEGORY_SHORT_TAGS[category] || 'Industrial';
}

