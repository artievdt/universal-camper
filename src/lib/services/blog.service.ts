import type { BlogArticle } from '@/types/domain';

export async function fetchBlogs(): Promise<{
  blogs: BlogArticle[];
  total: number;
}> {
  const res = await fetch('/api/blogs');

  if (!res.ok) {
    throw new Error('Failed to load blogs');
  }

  return res.json();
}

export async function fetchBlogBySlug(slug: string): Promise<BlogArticle> {
  const res = await fetch(`/api/blogs/${encodeURIComponent(slug)}`);

  if (!res.ok) {
    throw new Error('Failed to load blog article');
  }

  return res.json();
}
