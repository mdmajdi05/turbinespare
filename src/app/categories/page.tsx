import type { Metadata } from 'next';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import Link from 'next/link';
import { getCatalogMeta } from '@/lib/catalog/store';
import { getCategoryImage, getCategoryShortTag } from '@/lib/catalog/product-content';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema, createItemListSchema } from '@/lib/seo/schema';

import FAQS from '@/data/faqs.json';
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Industrial & Gas Turbine Spare Parts Categories | TurbineSpare',
  description:
    'Explore TurbineSpare’s nine catalogue categories, including turbine parts, controls, instrumentation, pumps, valves, seals, and industrial components.',
};

export default function CategoriesPage() {
  const { totalProducts, categories } = getCatalogMeta();
  const categoryList = createItemListSchema(
    'TurbineSpare industrial spare part categories',
    categories.map((cat) => ({ name: cat.name, path: `/categories/${cat.slug}`, description: cat.description }))
  );

  return (
    <div className="py-6 pb-16">
      <StructuredData data={[createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Categories', path: '/categories' }]), categoryList]} />
      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-8">
        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Categories
            </span>
            <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
              Product Categories
            </h1>
            <p className="text-sm text-muted mt-1">
              Explore all {categories.length} industrial and gas turbine equipment categories
              covering {totalProducts.toLocaleString()}+ indexed parts.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Browse Full Catalog →
          </Link>
        </div>

        <QuickAnswer>
          TurbineSpare organizes its indexed gas turbine and industrial spare-part records into {categories.length} catalogue categories. Each category groups related equipment and component references; buyers can browse the descriptions, open matching sub-categories, review listed part records, and submit an RFQ for confirmation of the exact requirement. The catalogue currently contains {totalProducts.toLocaleString()} unique records.
        </QuickAnswer>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.name}
              className="bg-surface border border-border rounded-2xl overflow-hidden card-hover flex flex-col justify-between text-left"
            >
              <Link href={`/categories/${cat.slug}`} className="block">
                <div className="bg-background p-3 w-full">
                  <ResilientImage
                    src={getCategoryImage(cat.name)}
                    alt={cat.name}
                    className="w-full h-40 object-cover rounded-xl"
                  />
                </div>
                <div className="p-5 pb-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-primary">{cat.name}</h2>
                    <span className="font-mono text-[11px] font-semibold text-accent shrink-0">
                      {getCategoryShortTag(cat.name)}
                    </span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">{cat.description}</p>
                </div>
              </Link>

              <div className="px-5 pb-5 flex flex-col gap-3">
                {cat.subTypes && cat.subTypes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
                    {cat.subTypes.map((sub) => (
                      <Link
                        key={sub.slug}
                        href={`/categories/${cat.slug}/${sub.slug}`}
                        className="text-[11px] font-semibold text-foreground hover:text-accent bg-background hover:bg-accent-soft px-2.5 py-1 rounded-lg transition-colors"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-border w-full">
                  <span className="font-mono text-xs text-muted tabular-nums">
                    {cat.count.toLocaleString()} indexed SKUs
                  </span>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    Browse →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />

        <FaqSection
          questions={FAQS.categories}
        />
      </div>
    </div>
  );
}
