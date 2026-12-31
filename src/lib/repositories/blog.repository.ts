import blogsData from '@/mocks/data/blogs.json';
import type { BlogArticle } from '@/types/domain';

const ALL_BLOGS = blogsData as BlogArticle[];

export async function getAllBlogs(): Promise<BlogArticle[]> {
  return [...ALL_BLOGS].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
}

export async function getBlogBySlug(slug: string): Promise<BlogArticle | null> {
  return ALL_BLOGS.find((b) => b.slug === slug) ?? null;
}
