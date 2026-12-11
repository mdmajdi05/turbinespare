'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { BlogPost } from '@/types/catalog';
import { ResilientImage } from '@/components/ui/ResilientImage';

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
                  ? 'px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap'
                  : 'px-4 py-2 rounded-lg bg-surface border border-border text-primary hover:border-primary text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap'
              }
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visiblePosts.map((post) => (
          <article
            key={post.slug}
            className="bg-surface border border-border rounded-2xl p-6 flex flex-col justify-between gap-5 card-hover"
          >
            <div>
              <Link href={`/blog/${post.slug}`} className="block bg-background rounded-xl p-2 mb-4">
                <ResilientImage
                  src={post.image}
                  alt={post.title}
                  className="w-full h-48 object-cover rounded-lg"
                />
              </Link>
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-accent ">
                <span>{post.category}</span>
                <span aria-hidden="true">·</span>
                <span>{post.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="text-lg font-semibold text-primary mt-2 leading-[1.4]">
                <Link href={`/blog/${post.slug}`} className="hover:text-accent transition-colors">
                  {post.title}
                </Link>
              </h2>
              <p className="text-xs text-muted mt-2 leading-relaxed">{post.excerpt}</p>
            </div>
            <Link
              href={`/blog/${post.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-primary transition-colors"
            >
              <span>Read Technical Guide</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
