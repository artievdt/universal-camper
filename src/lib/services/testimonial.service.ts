import { apiGet } from '@/lib/api/api-client';
import { getImageUrl } from '@/lib/helper';

export interface WebTestimonial {
  _id: string;
  name: string;
  image?: string;
  location?: string;
  review: string;
  rating: number;
  sequence?: number;
}

interface TestimonialApiResponse {
  statusCode: number;
  message: string;
  count: number;
  data: WebTestimonial[];
}

export interface PaginatedTestimonialsResponse {
  items: WebTestimonial[];
  total: number;
  page: number;
  limit: number;
  hasNextPage: boolean;
}

/**
 * GET /api/v1/testimonials/web (public, sorted by sequence)
 */
export async function fetchWebTestimonials(
  params: { page?: number; limit?: number } = {},
  signal?: AbortSignal
): Promise<PaginatedTestimonialsResponse> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 12;

  try {
    const response = await apiGet<TestimonialApiResponse>('testimonials/web', {
      params: { page, limit },
      signal,
    });

    const items = (response?.data ?? [])
      .map((t) => ({ ...t, image: getImageUrl(t.image) }))
      .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
    const total = Number(response?.count ?? items.length);

    return {
      items,
      total,
      page,
      limit,
      hasNextPage: page * limit < total,
    };
  } catch {
    return { items: [], total: 0, page, limit, hasNextPage: false };
  }
}
