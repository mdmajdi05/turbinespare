import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BLOG_POSTS, getBlogPostBySlug } from '@/lib/blog/posts';
import { getBrandBySlug, getCategoryBySlug } from '@/lib/catalog/store';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema, getCanonicalSiteUrl } from '@/lib/seo/schema';

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: 'Guide Not Found — TurbineSpare' };
  }
  return {
    title: `${post.title} | TurbineSpare`,
    description: post.excerpt,
    alternates: { canonical: `/blog/${encodeURIComponent(post.slug)}` },
    authors: [{ name: 'TurbineSpare' }],
    openGraph: { title: post.title, description: post.excerpt, type: 'article', publishedTime: post.publishedAt },
  };
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const relatedCategories = post.relatedCategorySlugs
    .map((s) => getCategoryBySlug(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const relatedBrands = post.relatedBrandSlugs
    .map((s) => getBrandBySlug(s))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  const articleFaqs = post.articleFaqs || post.faqs || [];

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
    mainEntityOfPage: `${getCanonicalSiteUrl()}/blog/${post.slug}`,
    image: post.image.startsWith('http') ? post.image : `${getCanonicalSiteUrl()}${post.image}`,
    inLanguage: 'en',
    author: {
      '@type': 'Organization',
      '@id': `${getCanonicalSiteUrl()}/#organization`,
      name: 'TurbineSpare',
      url: getCanonicalSiteUrl(),
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${getCanonicalSiteUrl()}/#organization`,
      name: 'TurbineSpare',
      url: getCanonicalSiteUrl(),
    },
  };

  return (
    <div className="py-6 pb-16">
      <StructuredData data={[
        createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: post.title, path: `/blog/${post.slug}` }]),
        articleLd,
      ]} />
      <div className="max-w-[1040px] mx-auto px-6 flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to All Guides</span>
          </Link>
          <span className="font-mono text-xs font-semibold text-accent ">
            {post.category} · {post.readTime}
          </span>
        </div>

        <article className="bg-surface border border-border rounded-xl p-6 lg:p-10 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="font-mono text-xs text-muted">Published {post.publishedAt}{post.updatedAt ? ` · Updated ${post.updatedAt}` : ''} · Author: TurbineSpare · Publisher: TurbineSpare</div>
            <h1 className="text-2xl lg:text-4xl font-semibold text-primary leading-[1.4] text-balance">
              {post.title}
            </h1>
            <p className="text-sm lg:text-base text-muted leading-relaxed">{post.excerpt}</p>
            <QuickAnswer>{post.directAnswer || post.excerpt}</QuickAnswer>
          </div>

          <div className="bg-background border border-border rounded-2xl p-3">
            <ResilientImage
              src={post.image}
              alt={post.title}
              className="w-full h-64 lg:h-80 object-cover rounded-xl"
            />
          </div>

          {/* Key Takeaways */}
          <div className="bg-background border border-border rounded-2xl p-6 flex flex-col gap-3">
            <div className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Key Engineering Takeaways
            </div>
            <ul className="flex flex-col gap-2">
              {post.keyTakeaways.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                  <CheckCircle2
                    className="w-4 h-4 text-accent shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Body Sections */}
          <div className="flex flex-col gap-6 pt-2">
            {post.sections.map((section) => (
              <section key={section.heading} className="flex flex-col gap-3">
                <h2 className="text-xl font-semibold text-primary">{section.heading}</h2>
                {section.paragraphs.map((p) => (
                  <p key={p} className="text-sm text-foreground leading-relaxed">
                    {p}
                  </p>
                ))}
                {section.checklist && (
                  <ul className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-1.5 text-xs text-foreground list-disc pl-8">
                    {section.checklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <FaqSection
            title="Questions about this guide"
            questions={articleFaqs}
          />

          {/* Related Categories & Brands */}
          {(relatedCategories.length > 0 || relatedBrands.length > 0) && (
            <div className="border-t border-border pt-6 flex flex-col gap-4">
              <div className="font-mono text-xs font-semibold text-accent ">
                Related Catalog Sections
              </div>
              <div className="flex flex-wrap gap-2">
                {relatedCategories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/categories/${cat.slug}`}
                    className="px-4 py-2 rounded-lg bg-background border border-border hover:border-primary text-xs font-semibold text-primary transition-colors"
                  >
                    {cat.name} →
                  </Link>
                ))}
                {relatedBrands.map((brand) => (
                  <Link
                    key={brand.slug}
                    href={`/brands/${brand.slug}`}
                    className="px-4 py-2 rounded-lg bg-background border border-border hover:border-primary text-xs font-semibold text-primary transition-colors"
                  >
                    {brand.name} Spares →
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Bottom CTA */}
          <div className="bg-primary text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] font-semibold text-accent-contrast ">
                BOM Sourcing Support
              </div>
              <div className="text-base font-semibold mt-0.5">
                Need part verification or lead times for an upcoming outage?
              </div>
            </div>
            <RfqTrigger
              prefill={{ productName: post.title }}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover whitespace-nowrap"
            >
              <span>Request Quotation</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </RfqTrigger>
          </div>
        </article>

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
      </div>
    </div>
  );
}
