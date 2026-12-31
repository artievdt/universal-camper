import { apiGet } from '@/lib/api/api-client';
import { getImageUrl } from '@/lib/helper';
import type { BlogArticle } from '@/types/domain';

export interface PaginatedBlogsResponse {
  blogs: BlogArticle[];
  total: number;
  page: number;
  limit: number;
  hasNextPage: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeBlog(raw: unknown, idx = 0): BlogArticle | null {
  if (!isRecord(raw)) return null;
  const slug = String(raw.slug ?? raw.slugUrl ?? raw._id ?? raw.id ?? `post-${idx}`).trim();
  const title = String(raw.title ?? raw.name ?? '').trim();
  if (!title) return null;

  return {
    id: String(raw._id ?? raw.id ?? slug),
    slug,
    title,
    category: String(raw.category ?? 'Trek Guide'),
    tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
    publishedDate: String(raw.publishedDate ?? raw.createdAt ?? new Date().toISOString()).slice(
      0,
      10
    ),
    readTimeMinutes: Number(raw.readTimeMinutes ?? 4),
    author: String(raw.author ?? 'Universal Camper'),
    authorRole: String(raw.authorRole ?? 'Expedition Team'),
    excerpt: String(raw.excerpt ?? raw.shortDescription ?? ''),
    coverImage: getImageUrl(String(raw.coverImage ?? raw.image ?? raw.thumbnail ?? '')),
    imageAlt: String(raw.imageAlt ?? title),
    sections: Array.isArray(raw.sections)
      ? (raw.sections as BlogArticle['sections'])
      : raw.content
        ? [{ heading: '', paragraphs: [String(raw.content)] }]
        : [],
    relatedTrekSlugs: Array.isArray(raw.relatedTrekSlugs)
      ? raw.relatedTrekSlugs.map(String)
      : [],
  };
}

/**
 * Fetches published blogs from external API (assumed path: GET /api/v1/blogs/web).
 * Returns an empty list gracefully if the endpoint is not yet deployed.
 */
export async function fetchBlogsPaginated(
  params: { page?: number; limit?: number; search?: string; category?: string } = {},
  signal?: AbortSignal
): Promise<PaginatedBlogsResponse> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 9;

  try {
    const response = await apiGet<unknown>('blogs/web', {
      params: {
        page,
        limit,
        search: params.search,
        category: params.category,
      },
      signal,
    });

    const root = isRecord(response) ? response : {};
    const listRaw = Array.isArray(root.data)
      ? root.data
      : Array.isArray(root.blogs)
        ? root.blogs
        : Array.isArray(response)
          ? response
          : [];
    const blogs = listRaw
      .map((item, i) => normalizeBlog(item, i))
      .filter((b): b is BlogArticle => Boolean(b));
    const total = Number(root.count ?? root.total ?? blogs.length);

    return {
      blogs,
      total,
      page,
      limit,
      hasNextPage: page * limit < total,
    };
  } catch {
    return { blogs: [], total: 0, page, limit, hasNextPage: false };
  }
}

export async function fetchBlogs(): Promise<{ blogs: BlogArticle[]; total: number }> {
  const res = await fetchBlogsPaginated({ page: 1, limit: 50 });
  return { blogs: res.blogs, total: res.total };
}

export async function fetchBlogBySlug(slug: string): Promise<BlogArticle | null> {
  if (!slug?.trim()) return null;
  try {
    const response = await apiGet<unknown>(`blogs/web/${encodeURIComponent(slug.trim())}`);
    const root = isRecord(response) ? response : {};
    const data = root.data ?? root;
    return normalizeBlog(data);
  } catch {
    return null;
  }
}
