/* eslint-disable @typescript-eslint/no-explicit-any */

import { apiGet } from '@/lib/api/api-client';
import type { Trek, TrekBatch } from '@/types/domain';

/* =========================================================
   TYPES
========================================================= */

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

export interface PaginatedTreksResponse {
  treks: Trek[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface TrekLocationOption {
  label: string;
  value: string;
  iso2: string;
  stateId: number;
}

interface TrekLocationsApiResponse {
  statusCode: number;
  message: string;
  data: {
    country: string[];
    state: {
      name: string;
      iso2: string;
      stateId: number;
    }[];
  };
}

export interface UpcomingBatchFilterParams {
  month?: string;
  location?: string;
  status?: string;
  dateFrom?: string;
  trek?: string;
}

export interface GlobalSearchResponse {
  treks: {
    slug: string;
    name: string;
    region: string;
    durationDays: number;
    grade: string;
    startingPriceInr: number | null;
    heroImage: string;
  }[];
  categories: {
    label: string;
    href: string;
    subtitle: string;
  }[];
  blogs: {
    slug: string;
    title: string;
    category: string;
  }[];
}

/* =========================================================
   RESPONSE HELPERS
========================================================= */

function getPayload(response: unknown): any {
  if (!response || typeof response !== 'object') {
    return response;
  }

  const result = response as Record<string, any>;

  if (result.data !== undefined) {
    return result.data;
  }

  return response;
}

function normalizeTreks(response: unknown): Trek[] {
  if (Array.isArray(response)) {
    return response as Trek[];
  }

  if (!response || typeof response !== 'object') {
    return [];
  }

  const result = response as Record<string, any>;

  if (Array.isArray(result.treks)) {
    return result.treks as Trek[];
  }

  if (Array.isArray(result.results)) {
    return result.results as Trek[];
  }

  if (Array.isArray(result.data)) {
    return result.data as Trek[];
  }

  if (result.data && typeof result.data === 'object') {
    return normalizeTreks(result.data);
  }

  return [];
}

function normalizeTrekResponse(
  response: unknown,
  requestedPage: number,
  requestedLimit: number
): PaginatedTreksResponse {
  const payload = getPayload(response);

  const treks = normalizeTreks(payload);

  const pagination = payload?.pagination ?? {};

  const total = Number(payload?.total ?? pagination.total ?? 0);

  const page = Number(payload?.page ?? pagination.page) || requestedPage;

  const limit = Number(payload?.limit ?? pagination.limit) || requestedLimit;

  const totalPages =
    Number(payload?.totalPages ?? pagination.totalPages) || Math.ceil(total / limit);

  const hasNextPage =
    typeof payload?.hasNextPage === 'boolean'
      ? payload.hasNextPage
      : typeof pagination.hasNextPage === 'boolean'
        ? pagination.hasNextPage
        : total > 0
          ? page < totalPages
          : treks.length >= limit;

  const hasPreviousPage =
    typeof payload?.hasPreviousPage === 'boolean'
      ? payload.hasPreviousPage
      : typeof pagination.hasPreviousPage === 'boolean'
        ? pagination.hasPreviousPage
        : page > 1;

  return {
    treks,
    total,
    page,
    limit,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  };
}

/* =========================================================
   TREK LISTING API
   GET /api/v1/treks/web
========================================================= */

export async function fetchFilteredTreks(
  params: TrekFilterParams,
  signal?: AbortSignal
): Promise<PaginatedTreksResponse> {
  const query: Record<string, string | number | undefined> = {
    page: params.page ?? 1,
    limit: params.limit ?? 12,
  };

  if (params.q?.trim()) {
    query.search = params.q.trim();
  }

  if (params.month && params.month !== 'all') {
    query.month = params.month.toLowerCase();
  }

  if (params.season && params.season !== 'all') {
    query.season = params.season;
  }

  if (params.location && params.location !== 'all') {
    query.location = params.location;
  }

  if (params.grade && params.grade !== 'all') {
    query.grade = params.grade;
  }

  if (params.duration && params.duration !== 'all') {
    query.duration = params.duration;
  }

  if (params.theme && params.theme !== 'all') {
    query.theme = params.theme;
  }

  if (params.priceRange && params.priceRange !== 'all') {
    query.priceRange = params.priceRange;
  }

  if (params.sort && params.sort !== 'featured') {
    query.sort = params.sort;
  }

  const response = await apiGet<unknown>('treks/web', {
    params: query,
    signal,
  });

  return normalizeTrekResponse(response, params.page ?? 1, params.limit ?? 12);
}

/* =========================================================
   TREK LOCATIONS / REGIONS API
   GET /api/v1/treks/locations

   API RESPONSE:
   {
     statusCode: 200,
     message: "...",
     data: {
       country: ["IN", "India"],
       state: [
         {
           name: "Himachal Pradesh",
           iso2: "HP",
           stateId: 4020
         }
       ]
     }
   }
========================================================= */

export async function fetchTrekLocations(signal?: AbortSignal): Promise<TrekLocationOption[]> {
  const response = await apiGet<TrekLocationsApiResponse>('treks/locations', { signal });

  const states = response?.data?.state ?? [];

  const options: TrekLocationOption[] = states
    .filter((state) => typeof state.name === 'string' && state.name.trim().length > 0)
    .map((state) => ({
      label: state.name.trim(),
      value: state.name.trim(),
      iso2: state.iso2,
      stateId: state.stateId,
    }));

  // Remove duplicate states.
  return Array.from(
    new Map(options.map((option) => [option.value.toLowerCase(), option])).values()
  );
}

/* =========================================================
   ALL TREKS
========================================================= */

export async function getAllTreks(signal?: AbortSignal): Promise<Trek[]> {
  const response = await apiGet<unknown>('treks/web', {
    signal,
  });

  return normalizeTreks(response);
}

export async function getFeaturedTreks(): Promise<Trek[]> {
  const treks = await getAllTreks();

  return treks.filter((trek) => trek.featured);
}

export async function getTrekBySlug(slug: string): Promise<Trek | null> {
  if (!slug) return null;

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

/* =========================================================
   UPCOMING BATCHES
========================================================= */

export async function fetchFilteredBatches(
  params: UpcomingBatchFilterParams
): Promise<{ batches: TrekBatch[]; total: number }> {
  const query: Record<string, string> = {};

  if (params.month && params.month !== 'all') {
    query.month = params.month;
  }

  if (params.location && params.location !== 'all') {
    query.location = params.location;
  }

  if (params.status && params.status !== 'all') {
    query.status = params.status;
  }

  if (params.dateFrom?.trim()) {
    query.dateFrom = params.dateFrom.trim();
  }

  if (params.trek?.trim()) {
    query.trek = params.trek.trim();
  }

  const response = await apiGet<unknown>('batches', {
    params: query,
  });

  const payload = getPayload(response);

  return {
    batches: Array.isArray(payload?.batches) ? payload.batches : [],
    total: Number(payload?.total ?? 0),
  };
}

export async function fetchBatchesForTrek(trekSlug: string): Promise<{ batches: TrekBatch[] }> {
  if (!trekSlug) {
    return { batches: [] };
  }

  const response = await apiGet<unknown>('batches', {
    params: { trek: trekSlug },
  });

  const payload = getPayload(response);

  return {
    batches: Array.isArray(payload?.batches) ? payload.batches : [],
  };
}

/* =========================================================
   GLOBAL SEARCH
========================================================= */

export async function fetchGlobalSearch(query: string): Promise<GlobalSearchResponse> {
  return apiGet<GlobalSearchResponse>('search', {
    params: { q: query },
  });
}

export type TrekApiRecord = Record<string, unknown>;

export async function fetchTrekById(
  id: string,
  signal?: AbortSignal
): Promise<TrekApiRecord | null> {
  if (!id?.trim()) return null;

  const response = await apiGet<unknown>(`treks/web/${encodeURIComponent(id.trim())}`, { signal });

  const payload = getPayload(response);

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return null;
  }

  return payload as TrekApiRecord;
}
