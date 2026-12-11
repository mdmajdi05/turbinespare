import blogPosts from '@/data/blog-posts.json';
import type { BlogPost } from '@/types/catalog';

/** Blog article content and article FAQs are maintained in blog-posts.json. */
export const BLOG_POSTS = blogPosts as BlogPost[];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

