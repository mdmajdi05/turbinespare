import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BLOG_POSTS, getBlogPostBySlug } from '@/lib/blog/posts';
import { getLiveBrandBySlug, getLiveCategoryBySlug } from '@/lib/catalog/remote-store';
import { CategoryIconPanel } from '@/components/ui/CategoryIcon';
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
    return {
      title: 'Guide Not Found',
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getCanonicalSiteUrl();
  const url = `${siteUrl}/blog/${encodeURIComponent(post.slug)}`;
  const ogImage = post.image.startsWith('http') ? post.image : `${siteUrl}${post.image}`;

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${encodeURIComponent(post.slug)}` },
    authors: [{ name: 'TurbineSpare' }],
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      url,
      siteName: 'TurbineSpare',
      locale: 'en_US',
      publishedTime: post.publishedAt,
      ...(post.updatedAt ? { modifiedTime: post.updatedAt } : {}),
      images: [{ url: ogImage, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [ogImage],
    },
  };
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const [resolvedCategories, resolvedBrands] = await Promise.all([
    Promise.all(post.relatedCategorySlugs.map((s) => getLiveCategoryBySlug(s))),
    Promise.all(post.relatedBrandSlugs.map((s) => getLiveBrandBySlug(s))),
  ]);

  const relatedCategories = resolvedCategories.filter(
    (c): c is NonNullable<typeof c> => Boolean(c)
  );
  const relatedBrands = resolvedBrands.filter(
    (b): b is NonNullable<typeof b> => Boolean(b)
  );
  const moreGuides = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  const articleFaqs = post.articleFaqs || post.faqs || [];
  const siteUrl = getCanonicalSiteUrl();

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
    mainEntityOfPage: `${siteUrl}/blog/${encodeURIComponent(post.slug)}`,
    image: post.image.startsWith('http') ? post.image : `${siteUrl}${post.image}`,
    inLanguage: 'en',
    author: {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'TurbineSpare',
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'TurbineSpare',
      url: siteUrl,
    },
  };

  return (
    <div className="py-6 pb-16">
      <StructuredData
        data={[
          createBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: post.title, path: `/blog/${encodeURIComponent(post.slug)}` },
          ]),
          articleLd,
        ]}
      />
      <div className="max-w-[1040px] mx-auto px-6 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to All Guides</span>
          </Link>
          <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 font-mono text-[11px] font-semibold text-accent">
            {post.category} · {post.readTime}
          </span>
        </div>

        <article className="bg-surface border border-border rounded-2xl p-6 lg:p-10 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="font-mono text-xs text-muted">
              Published {post.publishedAt}
              {post.updatedAt ? ` · Updated ${post.updatedAt}` : ''} · Author: TurbineSpare
            </div>
            <h1 className="text-2xl lg:text-4xl font-semibold text-primary leading-[1.3] text-balance">
              {post.title}
            </h1>
            <p className="text-sm lg:text-base text-muted leading-relaxed">{post.excerpt}</p>
            <QuickAnswer>{post.directAnswer || post.excerpt}</QuickAnswer>
          </div>

          <div className="bg-background border border-border rounded-2xl p-3">
            <CategoryIconPanel
              category={`${post.category} ${post.title}`}
              badge={post.readTime}
              label={post.category}
              size="lg"
            />
          </div>

          {/* Key Takeaways */}
          <div className="bg-background border border-border rounded-2xl p-6 flex flex-col gap-3">
            <div className="font-mono text-xs font-semibold text-accent tracking-normal">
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
                  <ul className="bg-background border border-border rounded-xl p-4 flex flex-col gap-1.5 text-xs text-foreground list-disc pl-8">
                    {section.checklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {articleFaqs.length > 0 && (
            <FaqSection
              title="Questions about this guide"
              questions={articleFaqs}
            />
          )}

          {/* Related Categories & Brands */}
          {(relatedCategories.length > 0 || relatedBrands.length > 0) && (
            <div className="border-t border-border pt-6 flex flex-col gap-4">
              <div className="font-mono text-xs font-semibold text-accent">
                Related Catalog Sections
              </div>
              <div className="flex flex-wrap gap-2">
                {relatedCategories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/categories/${encodeURIComponent(cat.slug)}`}
                    className="px-4 py-2 rounded-lg bg-background border border-border hover:border-primary/50 text-xs font-semibold text-primary transition-colors"
                  >
                    {cat.name} →
                  </Link>
                ))}
                {relatedBrands.map((brand) => (
                  <Link
                    key={brand.slug}
                    href={`/brands/${encodeURIComponent(brand.slug)}`}
                    className="px-4 py-2 rounded-lg bg-background border border-border hover:border-primary/50 text-xs font-semibold text-primary transition-colors"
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
              <div className="font-mono text-[11px] font-semibold text-accent-contrast">
                BOM Sourcing Support
              </div>
              <div className="text-base font-semibold mt-0.5">
                Need part verification or lead times for an upcoming outage?
              </div>
            </div>
            <RfqTrigger
              prefill={{ productName: post.title }}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover whitespace-nowrap"
            >
              <span>Request Quotation</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </RfqTrigger>
          </div>
        </article>

        {/* More Guides */}
        {moreGuides.length > 0 && (
          <section className="flex flex-col gap-4 pt-2">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-primary">More Technical Guides</h2>
              <Link href="/blog" className="text-xs font-semibold text-accent hover:underline">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {moreGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/blog/${encodeURIComponent(guide.slug)}`}
                  className="group flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <div>
                    <span className="font-mono text-[10px] font-semibold text-accent">
                      {guide.category} · {guide.readTime}
                    </span>
                    <h3 className="mt-1.5 text-sm font-semibold leading-snug text-primary line-clamp-2 group-hover:text-accent">
                      {guide.title}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                    Read guide <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
      </div>
    </div>
  );
}
