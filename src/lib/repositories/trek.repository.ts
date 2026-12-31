import { apiGet } from '@/lib/api/api-client';
import type { Trek } from '@/types/domain';

export interface TrekFilterParams {
  q?: string;
  month?: string;
  season?: string;
  location?: string;
  grade?: string;
  duration?: string;
  theme?: string;
  priceRange?: string;
  page?: number;
  limit?: number;
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'duration-asc' | 'altitude-desc';
}

export interface TrekApiResponse {
  treks: Trek[];
  total: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  hasNextPage?: boolean;
}

function normalizeTreks(response: unknown): Trek[] {
  if (Array.isArray(response)) {
    return response as Trek[];
  }

  if (!response || typeof response !== 'object') {
    return [];
  }

  const result = response as Record<string, unknown>;

  if (Array.isArray(result.treks)) {
    return result.treks as Trek[];
  }

  if (Array.isArray(result.data)) {
    return result.data as Trek[];
  }

  if (Array.isArray(result.results)) {
    return result.results as Trek[];
  }

  if (result.data && typeof result.data === 'object') {
    return normalizeTreks(result.data);
  }

  return [];
}

/**
 * Fetch all treks.
 * Used by trek detail and related trek functionality.
 */
export async function getAllTreks(): Promise<Trek[]> {
  const response = await apiGet<unknown>('treks/web');
  return normalizeTreks(response);
}

export async function getFeaturedTreks(): Promise<Trek[]> {
  const treks = await getAllTreks();
  return treks.filter((trek) => trek.featured);
}

export async function getTrekBySlug(slug: string): Promise<Trek | null> {
  const treks = await getAllTreks();

  return treks.find((trek) => trek.slugUrl === slug || trek.slug === slug) ?? null;
}

export async function getRelatedTreks(trek: Trek, limit = 3): Promise<Trek[]> {
  const treks = await getAllTreks();

  return treks
    .filter(
      (candidate) =>
        candidate._id !== trek._id &&
        (candidate.regionSlug === trek.regionSlug || candidate.grade === trek.grade)
    )
    .slice(0, limit);
}
