import { apiGet, buildAuthHeaders } from '@/lib/api/api-client';
import type { TrekFaq } from '@/types/domain';

export interface WebFaq extends TrekFaq {
  _id?: string;
  category?: string;
  status?: boolean;
}

export interface PaginatedFaqsResponse {
  items: WebFaq[];
  total: number;
  page: number;
  limit: number;
  hasNextPage: boolean;
  requiresAuth?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeFaqs(response: unknown): WebFaq[] {
  let current: unknown = response;
  for (let i = 0; i < 4; i += 1) {
    if (Array.isArray(current)) {
      return current
        .filter(isRecord)
        .map((row) => ({
          _id: typeof row._id === 'string' ? row._id : undefined,
          question: String(row.question ?? row.que ?? row.title ?? '').trim(),
          answer: String(row.answer ?? row.description ?? row.content ?? '').trim(),
          category: typeof row.category === 'string' ? row.category : undefined,
          status: typeof row.status === 'boolean' ? row.status : undefined,
        }))
        .filter((f) => Boolean(f.question && f.answer));
    }
    if (!isRecord(current)) return [];
    if (Array.isArray(current.faqs)) {
      current = current.faqs;
      continue;
    }
    if (Array.isArray(current.items)) {
      current = current.items;
      continue;
    }
    if (current.data !== undefined) {
      current = current.data;
      continue;
    }
    return [];
  }
  return [];
}

/**
 * Fetches FAQs from live Swagger endpoint GET /faqs/dropdown (or /faqs).
 * Note: In the live backend, /faqs and /faqs/dropdown currently require a Bearer token;
 * returns an empty list with `requiresAuth: true` when accessed without a token.
 */
export async function fetchFaqs(
  params: { page?: number; limit?: number; search?: string } = {},
  token?: string | null,
  signal?: AbortSignal
): Promise<PaginatedFaqsResponse> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;

  try {
    const response = await apiGet<unknown>(token ? 'faqs' : 'faqs/dropdown', {
      params: token
        ? { page, limit, search: params.search, status: true }
        : undefined,
      headers: buildAuthHeaders(token),
      signal,
    });

    const items = normalizeFaqs(response);
    const root = isRecord(response) ? response : {};
    const total = Number(root.count ?? items.length);

    return {
      items,
      total,
      page,
      limit,
      hasNextPage: page * limit < total,
      requiresAuth: false,
    };
  } catch (err) {
    const status = (err as { status?: number })?.status;
    return {
      items: [],
      total: 0,
      page,
      limit,
      hasNextPage: false,
      requiresAuth: status === 401 || status === 403,
    };
  }
}
