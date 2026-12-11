import brandContent from '@/data/brand-content.json';

/** Brand groupings and descriptive copy are maintained in brand-content.json. */
export const BRAND_GROUP_ORDER = brandContent.BRAND_GROUP_ORDER as string[];
export const BRAND_SECTOR_DESCRIPTIONS = brandContent.BRAND_SECTOR_DESCRIPTIONS as Record<string, string>;
export const BRAND_HIGHLIGHTS = brandContent.BRAND_HIGHLIGHTS as Record<string, { focus: string; systems: string[] }>;

