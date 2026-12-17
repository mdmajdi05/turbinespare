import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '@/lib/blog/posts';
import { BlogListClient } from '@/components/blog/BlogListClient';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema } from '@/lib/seo/schema';

import FAQS from '@/data/faqs.json';
export const metadata: Metadata = {
  title: 'Gas Turbine & Industrial Spare Parts Guides | TurbineSpare',
  description:
    'Read practical guides on gas turbine components, part-number identification, legacy controls, outage procurement, RFQ preparation, and industrial spare-part sourcing.',
  alternates: { canonical: '/blog' },
};

export default function BlogPage() {
  return (
    <div className="py-6 pb-16">
      <StructuredData data={createBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }])} />
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-8">
        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Technical Knowledge Base
            </span>
            <h1 className="text-2xl lg:text-3xl font-semibold text-primary tracking-tight mt-1">
              Turbine Procurement &amp; Engineering Guides
            </h1>
            <p className="text-sm text-muted mt-1 max-w-2xl">
              Practical reference articles covering hot gas path hardware, legacy Mark IV/V &amp;
              Bently Nevada sourcing, and multi-OEM turnaround BOM strategies.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span>Speak With Engineering Desk</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <QuickAnswer label="TL;DR">
          The TurbineSpare knowledge base publishes practical procurement and component-reference guides for industrial maintenance teams. Topics include hot gas path components, turbine outage planning, legacy Speedtronic and Bently Nevada hardware, valve reliability, part-number identification, and preparing a complete spare-parts RFQ.
        </QuickAnswer>

        <BlogListClient posts={BLOG_POSTS} />

        <FaqSection questions={FAQS.blog} />

        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
      </div>
    </div>
  );
}
