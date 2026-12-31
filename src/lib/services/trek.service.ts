/* eslint-disable @typescript-eslint/no-explicit-any */
import { apiGet, buildAuthHeaders } from '@/lib/api/api-client';
import { getImageUrl, slugify } from '@/lib/helper';
import type { Trek, TrekBatch } from '@/types/domain';

export interface TrekFilterParams {
  q?: string;
  month?: string;
  season?: string;
  location?: string;
  countryId?: string;
  stateId?: string;
  grade?: string;
  duration?: string;
  theme?: string;
  priceRange?: string;
  status?: 'draft' | 'published' | 'inactive';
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

export interface GlobalSearchResponse {
  treks: {
    _id: string;
    slug: string;
    slugUrl: string;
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

function getPayload(response: unknown): any {
  if (!response || typeof response !== 'object') return response;
  const result = response as Record<string, any>;
  if (result.data !== undefined) return result.data;
  return response;
}

export function normalizeTrekRecord(raw: any): Trek {
  const rec = raw && typeof raw === 'object' ? raw : {};
  const stateName =
    typeof rec.state === 'object' && rec.state?.name
      ? String(rec.state.name)
      : typeof rec.stateId === 'string'
        ? rec.stateId.trim()
        : typeof rec.region === 'string'
          ? rec.region.trim()
          : '';
  const slugUrl = String(rec.slugUrl || rec.slug || slugify(String(rec.name || rec._id || 'trek')));
  const cleanedThumb = getImageUrl(
    rec.thumbnail ||
      rec.thumbnailUrl ||
      rec.heroImage ||
      rec.bannerImage ||
      (Array.isArray(rec.bannerImages) ? rec.bannerImages[0]?.image : '')
  );
  const priceNum = Number(
    rec.price ?? rec.startingPriceInr ?? rec.startingPrice ?? rec.basePrice ?? NaN
  );

  return {
    ...rec,
    _id: String(rec._id || rec.id || slugUrl),
    name: String(rec.name || ''),
    slug: slugUrl,
    slugUrl,
    countryId: String(rec.countryId || 'India'),
    stateId: stateName,
    region: stateName || String(rec.countryId || ''),
    regionSlug: slugify(stateName || String(rec.countryId || 'himalayas')),
    grade: String(rec.grade || rec.difficulty || '').toLowerCase(),
    difficulty: String(rec.grade || rec.difficulty || ''),
    badge: typeof rec.badge === 'string' ? rec.badge : '',
    shortDescription: typeof rec.shortDescription === 'string' ? rec.shortDescription : '',
    longDescription: typeof rec.longDescription === 'string' ? rec.longDescription : '',
    overview: typeof rec.longDescription === 'string' ? rec.longDescription : rec.overview || '',
    thumbnail: cleanedThumb,
    heroImage: cleanedThumb,
    price: Number.isFinite(priceNum) && priceNum > 0 ? priceNum : null,
    startingPriceInr: (Number.isFinite(priceNum) && priceNum > 0 ? priceNum : null) as null,
    highlights: Array.isArray(rec.highlights) ? rec.highlights : [],
    itinerary: Array.isArray(rec.itinerary) ? rec.itinerary : [],
    faqs: Array.isArray(rec.faqs) ? rec.faqs : Array.isArray(rec.faqIds) ? rec.faqIds : [],
    baseCamp: rec.baseCamp || '',
    coordinates: rec.coordinates || { lat: 0, lon: 0, locationLabel: stateName },
    featured: Boolean(rec.featured || rec.badge),
    status: Boolean(rec.status ?? true),
    trekStatus: String(rec.trekStatus || 'published'),
    createdAt: String(rec.createdAt || ''),
  };
}

function normalizeTreks(response: unknown): Trek[] {
  if (Array.isArray(response)) return response.map(normalizeTrekRecord);
  if (!response || typeof response !== 'object') return [];
  const result = response as Record<string, any>;
  if (Array.isArray(result.treks)) return result.treks.map(normalizeTrekRecord);
  if (Array.isArray(result.results)) return result.results.map(normalizeTrekRecord);
  if (Array.isArray(result.data)) return result.data.map(normalizeTrekRecord);
  if (result.data && typeof result.data === 'object') return normalizeTreks(result.data);
  return [];
}

function normalizeTrekResponse(
  response: unknown,
  requestedPage: number,
  requestedLimit: number
): PaginatedTreksResponse {
  const root = response && typeof response === 'object' ? (response as Record<string, any>) : {};
  const payload = getPayload(response);
  const treks = normalizeTreks(payload);
  const pagination = payload?.pagination ?? {};

  const total = Number(root.count ?? payload?.total ?? pagination.total ?? treks.length);
  const page = Number(payload?.page ?? pagination.page) || requestedPage;
  const limit = Number(payload?.limit ?? pagination.limit) || requestedLimit;
  const totalPages =
    Number(payload?.totalPages ?? pagination.totalPages) ||
    Math.max(1, Math.ceil(total / limit));

  const hasNextPage =
    typeof payload?.hasNextPage === 'boolean'
      ? payload.hasNextPage
      : typeof pagination.hasNextPage === 'boolean'
        ? pagination.hasNextPage
        : page * limit < total;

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

/**
 * GET /api/v1/treks/web
 * Always sends difficulty under the backend key `grade`.
 */
export async function fetchFilteredTreks(
  params: TrekFilterParams,
  signal?: AbortSignal,
  token?: string | null
): Promise<PaginatedTreksResponse> {
  const query: Record<string, string | number | undefined> = {
    page: params.page ?? 1,
    limit: params.limit ?? 12,
  };

  if (params.q?.trim()) query.search = params.q.trim();
  if (params.month && params.month !== 'all') query.month = params.month.toLowerCase();
  if (params.season && params.season !== 'all') query.season = params.season.toLowerCase();
  if (params.location && params.location !== 'all') query.stateId = params.location;
  if (params.stateId && params.stateId !== 'all') query.stateId = params.stateId;
  if (params.countryId && params.countryId !== 'all') query.countryId = params.countryId;
  if (params.grade && params.grade !== 'all') query.grade = params.grade.toLowerCase();
  if (params.status) query.status = params.status;

  if (params.sort && params.sort !== 'featured') {
    const sortMap: Record<string, { sortBy: string; sortOrder: 'asc' | 'desc' }> = {
      'price-asc': { sortBy: 'price', sortOrder: 'asc' },
      'price-desc': { sortBy: 'price', sortOrder: 'desc' },
      'duration-asc': { sortBy: 'durationDays', sortOrder: 'asc' },
      'altitude-desc': { sortBy: 'maxAltitude', sortOrder: 'desc' },
    };
    const mapped = sortMap[params.sort];
    if (mapped) {
      query.sortBy = mapped.sortBy;
      query.sortOrder = mapped.sortOrder;
    }
  }

  const response = await apiGet<unknown>('treks/web', {
    params: query,
    signal,
    headers: buildAuthHeaders(token),
  });

  const normalized = normalizeTrekResponse(response, params.page ?? 1, params.limit ?? 12);

  // Optional client-side duration refinement since Swagger /treks/web doesn't list a duration param
  let finalTreks = normalized.treks;
  if (params.duration && params.duration !== 'all') {
    finalTreks = finalTreks.filter((trek) => {
      const h = trek.highlights?.find((x) =>
        ['days', 'duration'].includes(x.key?.toLowerCase() ?? '')
      );
      const match = String(h?.value ?? '').match(/\d+/);
      const days = match ? Number(match[0]) : null;
      if (days === null) return true;
      if (params.duration === 'weekend') return days <= 3;
      if (params.duration === '4-to-6-days') return days >= 4 && days <= 6;
      if (params.duration === '7-plus-days') return days >= 7;
      return true;
    });
  }

  return {
    ...normalized,
    treks: finalTreks,
  };
}

/**
 * GET /api/v1/treks/locations
 */
export async function fetchTrekLocations(signal?: AbortSignal): Promise<TrekLocationOption[]> {
  try {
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
    return Array.from(
      new Map(options.map((option) => [option.value.toLowerCase(), option])).values()
    );
  } catch {
    return [];
  }
}

export async function getAllTreks(signal?: AbortSignal): Promise<Trek[]> {
  try {
    const res = await fetchFilteredTreks({ page: 1, limit: 100 }, signal);
    return res.treks;
  } catch {
    return [];
  }
}

export async function getFeaturedTreks(limit = 6): Promise<Trek[]> {
  const treks = await getAllTreks();
  const featured = treks.filter((t) => t.featured);
  return (featured.length > 0 ? featured : treks).slice(0, limit);
}

export async function getTrekBySlug(slug: string): Promise<Trek | null> {
  if (!slug) return null;
  const treks = await getAllTreks();
  return (
    treks.find(
      (t) =>
        t.slugUrl === slug || t.slug === slug || t._id === slug
    ) ?? null
  );
}

export type TrekApiRecord = Record<string, unknown>;

/**
 * GET /api/v1/treks/web/{id}
 */
export async function fetchTrekById(
  id: string,
  signal?: AbortSignal,
  options?: {
    isBasic?: boolean;
    isTrekDetails?: boolean;
    isAdditionalInfo?: boolean;
    isDeparture?: boolean;
  }
): Promise<TrekApiRecord | null> {
  if (!id?.trim()) return null;

  const response = await apiGet<unknown>(`treks/web/${encodeURIComponent(id.trim())}`, {
    signal,
    params: {
      isBasic: options?.isBasic ?? true,
      isTrekDetails: options?.isTrekDetails ?? true,
      isAdditionalInfo: options?.isAdditionalInfo ?? true,
      isDeparture: options?.isDeparture ?? true,
    },
  });

  const payload = getPayload(response);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return null;
  }
  return payload as TrekApiRecord;
}

/**
 * Extracts real departure batches from live treks via /treks/web/{id}?isDeparture=true
 */
export async function fetchUpcomingBatchesFromTreks(signal?: AbortSignal): Promise<TrekBatch[]> {
  try {
    const treks = await getAllTreks(signal);
    const details = await Promise.allSettled(
      treks.slice(0, 12).map((t) =>
        fetchTrekById(t._id, signal, {
          isBasic: true,
          isTrekDetails: false,
          isAdditionalInfo: false,
          isDeparture: true,
        })
      )
    );

    const batches: TrekBatch[] = [];
    details.forEach((result, idx) => {
      if (result.status !== 'fulfilled' || !result.value) return;
      const trek = treks[idx];
      const deps = result.value.departures;
      if (!Array.isArray(deps)) return;

      deps.forEach((dep: any, dIdx: number) => {
        if (!dep || typeof dep !== 'object') return;
        const start = String(dep.startDate ?? dep.departureDate ?? dep.fromDate ?? '');
        const end = String(dep.endDate ?? dep.returnDate ?? dep.toDate ?? start);
        const seats = Number(dep.availableSeats ?? dep.seats ?? dep.remainingSeats ?? 0);
        const priceNum = Number(dep.price ?? dep.amount ?? trek.price ?? NaN);
        const month =
          start && !Number.isNaN(Date.parse(start))
            ? new Date(start).toLocaleString('en-US', { month: 'long' })
            : String(dep.month || '');
        const status: TrekBatch['status'] =
          dep.status === 'Full' || seats <= 0
            ? 'Full'
            : dep.status === 'Filling Fast' || seats <= 4
              ? 'Filling Fast'
              : 'Open';

        batches.push({
          batchId: String(dep._id ?? dep.id ?? `${trek._id}-dep-${dIdx}`),
          trekSlug: trek.slugUrl || trek._id,
          trekName: trek.name,
          region: trek.stateId || trek.region || '',
          regionSlug: (trek.regionSlug as TrekBatch['regionSlug']) || 'uttarakhand',
          departureDateIso: start ? start.slice(0, 10) : '',
          returnDateIso: end ? end.slice(0, 10) : '',
          month,
          durationDays: Number(dep.durationDays ?? 5),
          availableSeats: Math.max(0, seats),
          priceInr: Number.isFinite(priceNum) && priceNum > 0 ? priceNum : null,
          status,
          pickupPoint: String(dep.pickupPoint ?? dep.baseCamp ?? trek.stateId ?? 'Base Camp'),
        });
      });
    });

    return batches.sort((a, b) => a.departureDateIso.localeCompare(b.departureDateIso));
  } catch {
    return [];
  }
}

/**
 * Live search backed directly by GET /api/v1/treks/web?search=...
 */
export async function fetchGlobalSearch(
  query: string,
  signal?: AbortSignal
): Promise<GlobalSearchResponse> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { treks: [], categories: [], blogs: [] };
  }

  const res = await fetchFilteredTreks({ q: trimmed, page: 1, limit: 6 }, signal);

  const categories: GlobalSearchResponse['categories'] = [];
  const lower = trimmed.toLowerCase();
  const seasons = ['winter', 'spring', 'summer', 'monsoon', 'autumn'];
  const grades = ['easy', 'moderate', 'difficult'];
  const months = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ];

  seasons.forEach((s) => {
    if (s.includes(lower)) {
      categories.push({
        label: `${s[0].toUpperCase()}${s.slice(1)} Treks`,
        href: `/treks/category/season/${s}`,
        subtitle: 'Season',
      });
    }
  });
  grades.forEach((g) => {
    if (g.includes(lower)) {
      categories.push({
        label: `${g[0].toUpperCase()}${g.slice(1)} Difficulty`,
        href: `/treks/category/grade/${g}`,
        subtitle: 'Difficulty',
      });
    }
  });
  months.forEach((m) => {
    if (m.includes(lower)) {
      categories.push({
        label: `${m[0].toUpperCase()}${m.slice(1)} Treks`,
        href: `/treks/category/month/${m}`,
        subtitle: 'Month',
      });
    }
  });

  return {
    treks: res.treks.map((t) => {
      const daysMatch = String(
        t.highlights?.find((h) => ['days', 'duration'].includes(h.key?.toLowerCase() ?? ''))
          ?.value ?? ''
      ).match(/\d+/);
      return {
        _id: t._id,
        slug: t.slugUrl,
        slugUrl: t.slugUrl,
        name: t.name,
        region: t.stateId || t.countryId || '',
        durationDays: daysMatch ? Number(daysMatch[0]) : 5,
        grade: t.grade,
        startingPriceInr: t.price,
        heroImage: t.thumbnail || '',
      };
    }),
    categories: categories.slice(0, 4),
    blogs: [],
  };
}
