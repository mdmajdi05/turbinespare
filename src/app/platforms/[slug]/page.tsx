import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PLATFORMS } from '@/lib/catalog/product-content';
import { getLiveCatalogMeta, queryLiveCatalogProducts } from '@/lib/catalog/remote-store';
import { ProductCard } from '@/components/catalog/ProductCard';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { createBreadcrumbSchema, createItemListSchema } from '@/lib/seo/schema';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import FAQS from '@/data/faqs.json';

interface PlatformDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PLATFORMS.map((plat) => ({ slug: plat.slug }));
}

export async function generateMetadata({ params }: PlatformDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const plat = PLATFORMS.find((p) => p.slug === slug);
  if (!plat) {
    return {
      title: 'Platform Not Found',
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${plat.tag}: ${plat.title} Spare Parts — TurbineSpare`,
    description: plat.description,
    alternates: { canonical: `/platforms/${encodeURIComponent(plat.slug)}` },
  };
}

export default async function PlatformDetailPage({ params }: PlatformDetailPageProps) {
  const { slug } = await params;
  const plat = PLATFORMS.find((p) => p.slug === slug);
  if (!plat) notFound();

  const [{ categories }, related] = await Promise.all([
    getLiveCatalogMeta(),
    queryLiveCatalogProducts({
      categories: plat.supportedCategories,
      limit: 12,
    }),
  ]);
  const categorySlugByName = new Map(categories.map((c) => [c.name.toLowerCase(), c.slug]));

  const itemList = createItemListSchema(
    `${plat.tag} (${plat.title}) spare part references`,
    related.items.map((item) => ({
      name: `${item.oem} ${item.part} — ${item.title}`,
      path: `/products/${item.slug}`,
      description: item.description,
    }))
  );

  return (
    <div className="py-6 pb-16">
      <StructuredData
        data={[
          createBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Platforms', path: '/platforms' },
            { name: plat.tag, path: `/platforms/${plat.slug}` },
          ]),
          itemList,
        ]}
      />

      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-8">
        <div className="flex items-center gap-2 text-xs text-muted">
          <Link href="/platforms" className="inline-flex items-center gap-1 font-semibold hover:text-primary">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Platforms</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-primary">{plat.tag}</span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-col gap-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="font-mono text-xs font-semibold text-accent tracking-normal">
                {plat.tag} · {plat.enquiryOem}
              </div>
              <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
                {plat.title}
              </h1>
              <p className="text-sm text-muted mt-1.5 leading-relaxed">{plat.description}</p>
              <QuickAnswer>
                TurbineSpare supports {plat.tag} ({plat.title}) with indexed catalogue references across {plat.supportedCategories.join(', ')}. Include your exact OEM part number, turbine serial or frame model, and required quantity when requesting a quote.
              </QuickAnswer>
            </div>
            <RfqTrigger
              prefill={{ productName: plat.title, model: plat.tag }}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap"
            >
              {plat.ctaLabel || 'Request quote'}
            </RfqTrigger>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border">
            <div>
              <h2 className="text-sm font-semibold text-primary mb-3">Supported Models &amp; Frames</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {plat.models.map((model) => (
                  <li
                    key={model}
                    className="bg-background border border-border rounded-lg px-3 py-2 text-xs font-medium text-primary"
                  >
                    {model}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-primary mb-3">Critical Systems Covered</h2>
              <ul className="flex flex-col gap-2">
                {plat.criticalSystems.map((sys) => (
                  <li
                    key={sys}
                    className="bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground"
                  >
                    {sys}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <span className="font-mono text-[11px] font-semibold text-muted mr-1">
              Supported Categories:
            </span>
            {plat.supportedCategories.map((catName) => {
              const catSlug = categorySlugByName.get(catName.toLowerCase());
              return catSlug ? (
                <Link
                  key={catName}
                  href={`/categories/${catSlug}`}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 font-medium text-primary transition-colors hover:border-primary"
                >
                  {catName}
                </Link>
              ) : (
                <span
                  key={catName}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 font-medium text-primary"
                >
                  {catName}
                </span>
              );
            })}
          </div>
        </div>

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-primary">
                Related Catalogue References
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Sample indexed parts across {plat.supportedCategories.join(', ')}.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-primary"
            >
              Browse full catalogue <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.items.map((part) => (
              <ProductCard key={part.id} part={part} compact />
            ))}
          </div>
        </section>

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
        <FaqSection questions={FAQS.platforms} variables={{ 'PLATFORMS.length': PLATFORMS.length }} />
      </div>
    </div>
  );
}
