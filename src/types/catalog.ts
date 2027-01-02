export type PartSource = 'curated' | 'featured' | 'legacy';

export interface PartItem {
  id: string;
  slug: string;
  legacyUrl?: string;
  part: string;
  title: string;
  oem: string;
  brandSlug: string;
  cat: string;
  catSlug: string;
  description: string;
  keywords?: string;
  tags?: string[];
  categorySlugs?: string[];
  source?: PartSource;
  img?: string;
}

export interface CategorySubType {
  slug: string;
  label: string;
  keywords: string[];
  description: string;
}

export interface CategoryMeta {
  name: string;
  short: string;
  slug: string;
  legacyPage?: string;
  description: string;
  count: number;
  featuredCount?: number;
  subTypes?: CategorySubType[];
}

export interface BrandMeta {
  name: string;
  slug: string;
  count: number;
  listedCount: number;
  featuredCount?: number;
  group: string;
  categories: string[];
  description: string;
}

export interface BrandGroupMeta {
  name: string;
  description: string;
  brands: BrandMeta[];
}

export interface CatalogMetaResponse {
  totalProducts: number;
  totalCategories?: number;
  totalBrands?: number;
  featuredTotal: number;
  categories: CategoryMeta[];
  brands: BrandMeta[];
  groups: BrandGroupMeta[];
}

export interface BrandsResponse {
  items: BrandMeta[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NavCategoryItem {
  name: string;
  short: string;
  slug: string;
  page?: string;
  description: string;
  count: number;
}

export interface NavBrandItem {
  name: string;
  count: number;
  group: string;
  categories: string[];
}

export interface NavGroupItem {
  name: string;
  description: string;
  brands: NavBrandItem[];
}

export interface NavCatalogData {
  total: number;
  categories: NavCategoryItem[];
  brands: NavBrandItem[];
  groups: NavGroupItem[];
}

export interface ProductsResponse {
  items: PartItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SearchResponse {
  query: string;
  products: PartItem[];
  brands: BrandMeta[];
  categories: CategoryMeta[];
  totalMatched: number;
}

export interface PlatformItem {
  id: string;
  slug: string;
  group: 'ge' | 'siemens' | 'controls';
  tag: string;
  title: string;
  description: string;
  ctaLabel: string;
  enquiryPart: string;
  enquiryOem: string;
  models: string[];
  criticalSystems: string[];
  supportedCategories: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  updatedAt?: string;
  readTime: string;
  excerpt: string;
  directAnswer?: string;
  faqs?: { question: string; answer: string }[];
  articleFaqs?: { question: string; answer: string }[];
  image: string;
  keyTakeaways: string[];
  sections: {
    heading: string;
    paragraphs: string[];
    checklist?: string[];
  }[];
  relatedCategorySlugs: string[];
  relatedBrandSlugs: string[];
}

export interface ServiceOffering {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  slaNote: string;
}

export interface InternalLinkItem {
  label: string;
  href: string;
  note?: string;
}
