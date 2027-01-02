'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { BlogPost } from '@/types/catalog';
import { CategoryIconPanel } from '@/components/ui/CategoryIcon';

export function BlogListClient({ posts }: { posts: BlogPost[] }) {
  const categories = ['All Guides', ...Array.from(new Set(posts.map((p) => p.category)))];
  const [activeCategory, setActiveCategory] = useState('All Guides');

  const visiblePosts =
    activeCategory === 'All Guides'
      ? posts
      : posts.filter((p) => p.category === activeCategory);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={
                active
                  ? 'px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-sm'
                  : 'px-4 py-2 rounded-lg bg-surface border border-border text-primary hover:border-primary/50 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap'
              }
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visiblePosts.map((post) => (
          <article
            key={post.slug}
            className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
          >
            <div>
              <Link href={`/blog/${encodeURIComponent(post.slug)}`} className="block mb-4">
                <CategoryIconPanel
                  category={`${post.category} ${post.title}`}
                  badge={post.readTime}
                  size="sm"
                />
              </Link>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-md border border-border/60 bg-background px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                  {post.category}
                </span>
                <span className="font-mono text-[10px] text-muted tabular-nums">
                  {post.publishedAt}
                </span>
              </div>
              <h2 className="mt-2.5 text-base font-semibold leading-snug text-primary">
                <Link
                  href={`/blog/${encodeURIComponent(post.slug)}`}
                  className="line-clamp-2 transition-colors group-hover:text-accent"
                >
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-muted line-clamp-3">{post.excerpt}</p>
            </div>
            <Link
              href={`/blog/${encodeURIComponent(post.slug)}`}
              className="inline-flex items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs font-semibold text-accent transition-colors hover:text-primary"
            >
              <span>Read Technical Guide</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
