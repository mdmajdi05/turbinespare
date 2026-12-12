import type { Metadata } from 'next';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, Layers, Globe } from 'lucide-react';
import { getProductBySlugOrPart, getRelatedProducts } from '@/lib/catalog/store';
import { getPartDescription } from '@/lib/catalog/presentation';
import { getCategoryImage } from '@/lib/catalog/product-content';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { ProductCard } from '@/components/catalog/ProductCard';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema, getCanonicalSiteUrl } from '@/lib/seo/schema';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { WhatsAppContextSync } from '@/components/rfq/WhatsAppContextSync';

import FAQS from '@/data/faqs.json';

// Catalogue data changes rarely, so cache each product page instead of rendering
// all 55k+ on every request. Pages are generated on first visit, then refreshed daily.
// If something on this page ever needs per-request data, switch back to force-dynamic.
export const revalidate = 86400;
export const dynamicParams = true;

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

function truncate(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length)}…`;
}

function toAbsoluteUrl(src: string | undefined, base: string): string | undefined {
  if (!src) return undefined;
  if (src.startsWith('http')) return src;
  return `${base}${src.startsWith('/') ? '' : '/'}${src}`;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const part = getProductBySlugOrPart(slug);
  if (!part) {
    return {
      title: 'Part Not Found',
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getCanonicalSiteUrl();
  const productPageUrl = `${siteUrl}/products/${encodeURIComponent(part.slug)}`;
  const productDescription = getPartDescription(part);
  const productImage = toAbsoluteUrl(part.img || getCategoryImage(part.cat), siteUrl);

  // The root layout's title.template appends " | TurbineSpare", so it is not repeated here.
  const title = `${part.part} (${part.oem}) — ${part.title}`;
  const description = truncate(
    `${productDescription} Request a quotation for this ${part.oem} part from TurbineSpare.`,
  );

  return {
    title,
    description,
    alternates: { canonical: productPageUrl },
    // openGraph/twitter replace the layout's values entirely, so shared fields are repeated here.
    openGraph: {
      title,
      description,
      type: 'website',
      url: productPageUrl,
      siteName: 'TurbineSpare',
      locale: 'en_IN',
      ...(productImage ? { images: [{ url: productImage, alt: `${part.title} — ${part.oem} ${part.part}` }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(productImage ? { images: [productImage] } : {}),
    },
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const part = getProductBySlugOrPart(slug);

  if (!part) {
    notFound();
  }

  // If the page was reached by part number or a non-canonical slug, send visitors
  // and crawlers to the single canonical URL.
  if (slug !== part.slug && safeDecode(slug) !== part.slug) {
    permanentRedirect(`/products/${encodeURIComponent(part.slug)}`);
  }

  const siteUrl = getCanonicalSiteUrl();
  const related = getRelatedProducts(part, 6);
  const imgSrc = part.img || getCategoryImage(part.cat);
  const productDescription = getPartDescription(part);
  const encodedSlug = encodeURIComponent(part.slug);
  const productPageUrl = `${siteUrl}/products/${encodedSlug}`;
  const schemaImage = toAbsoluteUrl(imgSrc, siteUrl);
  const pageTitle = `${part.part} (${part.oem}) — ${part.title}`;
  const schemaDescription = `${productDescription} Browse this ${part.oem} catalogue reference and request a quotation from TurbineSpare.`;

  // No "offers" block on purpose: items are quote-only (no public price or stock),
  // and an Offer without a real price would be invalid or misleading.
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${productPageUrl}#product`,
    name: part.title,
    sku: part.part,
    mpn: part.part,
    brand: {
      '@type': 'Brand',
      name: part.oem,
    },
    manufacturer: {
      '@type': 'Organization',
      name: part.oem,
    },
    category: part.cat,
    description: schemaDescription,
    ...(schemaImage ? { image: [schemaImage] } : {}),
    url: productPageUrl,
    mainEntityOfPage: { '@id': `${productPageUrl}#webpage` },
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'OEM part number', value: part.part },
      { '@type': 'PropertyValue', name: 'System category', value: part.cat },
    ],
  };

  const productPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemPage',
    '@id': `${productPageUrl}#webpage`,
    url: productPageUrl,
    name: pageTitle,
    description: schemaDescription,
    inLanguage: 'en',
    isPartOf: { '@id': `${siteUrl}/#website` },
    publisher: { '@id': `${siteUrl}/#organization` },
    mainEntity: { '@id': `${productPageUrl}#product` },
    ...(schemaImage ? { primaryImageOfPage: { '@type': 'ImageObject', url: schemaImage } } : {}),
  };

  return (
    <div className="py-6 pb-16">
      <WhatsAppContextSync productName={part.title} partNumber={part.part} />
      <StructuredData data={[
        // Matches the visible breadcrumb trail on the page (including the category).
        createBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Products', path: '/products' },
          { name: part.cat, path: `/categories/${part.catSlug}` },
          { name: part.oem, path: `/brands/${part.brandSlug}` },
          { name: part.part, path: `/products/${encodedSlug}` },
        ]),
        productPageJsonLd,
        productJsonLd,
      ]} />

      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <Link href="/products" className="inline-flex items-center gap-1 hover:text-primary font-semibold">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Products</span>
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/categories/${part.catSlug}`} className="hover:text-primary">
            {part.cat}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/brands/${part.brandSlug}`} className="hover:text-primary">
            {part.oem}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-mono font-semibold text-primary">{part.part}</span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start shadow-sm">
          <div className="lg:col-span-5">
            <div className="bg-background border border-border rounded-2xl p-4">
              <ResilientImage
                src={imgSrc}
                alt={
                  part.img
                    ? `${part.title} — ${part.oem} ${part.part}`
                    : `${part.cat} catalogue reference image`
                }
                className="w-full h-72 object-cover rounded-xl"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-5">
            <div>
              <div className="font-mono text-xs font-semibold text-accent  tracking-normal">
                {part.oem} · {part.cat}
              </div>
              <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1 text-balance">
                {part.title}
              </h1>
              <div className="font-mono text-sm font-semibold text-foreground mt-2 tabular-nums">
                Reference Part Number: {part.part}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Catalogue publisher: TurbineSpare. Confirm application, supply condition, and availability through an RFQ.
              </p>
            </div>

            <p className="text-sm text-muted leading-relaxed">{productDescription}</p>
            <QuickAnswer>
              This TurbineSpare catalogue record identifies {part.title} by OEM reference {part.part}, manufacturer {part.oem}, and category {part.cat}. The description is provided for initial identification; confirm the equipment model, drawing revision, offered condition, availability, and lead time through an RFQ before ordering.
            </QuickAnswer>

            <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent">
              <CheckCircle2 className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              <span>Availability and documentation details confirmed by quotation</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
              <div className="bg-background border border-border rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-accent ">
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>OEM</span>
                </div>
                <div className="font-semibold text-primary mt-1">{part.oem}</div>
              </div>
              <div className="bg-background border border-border rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-accent ">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Condition</span>
                </div>
                <div className="font-semibold text-primary mt-1">Supply condition confirmed in the quotation</div>
              </div>
              <div className="bg-background border border-border rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-accent ">
                  <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Logistics</span>
                </div>
                <div className="font-semibold text-primary mt-1">Shipping terms confirmed by destination</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border">
              <RfqTrigger prefill={{ productName: part.title, partNumber: part.part }} className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap">
                Request official quotation <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </RfqTrigger>
              <Link
                href={`/brands/${part.brandSlug}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-background border border-border hover:border-primary text-primary text-xs font-semibold transition-colors whitespace-nowrap"
              >
                More {part.oem} Spares
              </Link>
            </div>
          </div>
        </div>

        {/* Specifications Table */}
        <section className="bg-surface border border-border rounded-xl p-6 lg:p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-primary mb-4">Technical &amp; Commercial Reference</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <tbody className="divide-y divide-line">
                <tr>
                  <th className="py-3 px-4 font-semibold text-primary w-56 bg-background/60">OEM Part Number</th>
                  <td className="py-3 px-4 font-mono font-semibold text-foreground tabular-nums">
                    {part.part}
                  </td>
                </tr>
                <tr>
                  <th className="py-3 px-4 font-semibold text-primary bg-background/60">Manufacturer</th>
                  <td className="py-3 px-4 text-foreground">{part.oem}</td>
                </tr>
                <tr>
                  <th className="py-3 px-4 font-semibold text-primary bg-background/60">System Category</th>
                  <td className="py-3 px-4 text-foreground">{part.cat}</td>
                </tr>
                <tr>
                  <th className="py-3 px-4 font-semibold text-primary bg-background/60">Documentation</th>
                  <td className="py-3 px-4 text-foreground">
                    Documentation availability confirmed for the selected item
                  </td>
                </tr>
                <tr>
                  <th className="py-3 px-4 font-semibold text-primary bg-background/60">Quotation Verification</th>
                  <td className="py-3 px-4 text-foreground">
                    Provide the equipment model, drawing revision, and serial context with the RFQ
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />

        <FaqSection questions={FAQS.productDetail} variables={{ 'part.part': part.part, 'part.description': productDescription, 'part.oem': part.oem }} />

        {related.length > 0 && (
          <section className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-primary">Related {part.oem} Components</h2>
              <Link
                href={`/brands/${part.brandSlug}`}
                className="text-xs font-semibold text-accent hover:underline"
              >
                All {part.oem} parts →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((item) => (
                <ProductCard key={item.id} part={item} compact />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
