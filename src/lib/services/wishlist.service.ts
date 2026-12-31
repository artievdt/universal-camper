import { apiDelete, apiGet, apiPost, buildAuthHeaders } from '@/lib/api/api-client';
import type { Trek } from '@/types/domain';

export const GUEST_WISHLIST_STORAGE_KEY = 'uc_guest_wishlist';
const LOCAL_WISHLIST_PREFIX = 'local-';

export interface WishlistItem {
  _id: string;
  trekId: string | Trek;
  status?: boolean;
  addedAt?: string;
}

export interface ToggleWishlistPayload {
  trekId: string;
  status: boolean;
  trek?: Trek;
}

export interface PaginatedWishlistResponse {
  items: WishlistItem[];
  total: number;
  page: number;
  limit: number;
  hasNextPage: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isLocalWishlistId(wishlistId: string): boolean {
  return wishlistId.startsWith(LOCAL_WISHLIST_PREFIX);
}

/* -------------------------------------------------------------------------- */
/* Guest Wishlist (localStorage) — Flipkart-style instant save without login  */
/* -------------------------------------------------------------------------- */

export function readGuestWishlist(): WishlistItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isRecord).filter((item) => {
      return typeof item._id === 'string' && item.trekId !== undefined;
    }) as unknown as WishlistItem[];
  } catch {
    return [];
  }
}

function writeGuestWishlist(items: WishlistItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_WISHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors (private mode / quota).
  }
}

export function clearGuestWishlist(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_WISHLIST_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function toggleGuestWishlist(payload: ToggleWishlistPayload): WishlistItem[] {
  const current = readGuestWishlist();
  const filtered = current.filter((item) => getWishlistTrekId(item) !== payload.trekId);

  if (!payload.status) {
    writeGuestWishlist(filtered);
    return filtered;
  }

  const nextItem: WishlistItem = {
    _id: `${LOCAL_WISHLIST_PREFIX}${payload.trekId}`,
    trekId: payload.trek ?? payload.trekId,
    status: true,
    addedAt: new Date().toISOString(),
  };

  const next = [nextItem, ...filtered];
  writeGuestWishlist(next);
  return next;
}

export function removeGuestWishlistItem(wishlistId: string): WishlistItem[] {
  const current = readGuestWishlist();
  const next = current.filter((item) => item._id !== wishlistId);
  writeGuestWishlist(next);
  return next;
}

/* -------------------------------------------------------------------------- */
/* Guest -> Server Sync on Login (batch array per Swagger contract)           */
/* -------------------------------------------------------------------------- */

export async function syncGuestWishlistToServer(token: string): Promise<number> {
  if (!token) return 0;
  const guestItems = readGuestWishlist();
  if (guestItems.length === 0) return 0;

  const payload = guestItems
    .map((item) => getWishlistTrekId(item))
    .filter(Boolean)
    .map((trekId) => ({ trekId, status: true }));

  if (payload.length === 0) {
    clearGuestWishlist();
    return 0;
  }

  try {
    await apiPost<unknown>('wishlists/toggle', payload, {
      headers: buildAuthHeaders(token),
    });
    clearGuestWishlist();
    return payload.length;
  } catch {
    return 0;
  }
}

/* -------------------------------------------------------------------------- */
/* Live API + Guest Unified Wishlist Functions                                */
/* -------------------------------------------------------------------------- */

export async function fetchWishlist(token?: string | null): Promise<WishlistItem[]> {
  if (!token) {
    return readGuestWishlist();
  }

  const response = await apiGet<unknown>('wishlists', {
    params: { page: 1, limit: 100, status: true },
    headers: buildAuthHeaders(token),
  });

  return extractWishlistItems(response);
}

export async function fetchWishlistPaginated(
  params: { page: number; limit: number },
  token?: string | null
): Promise<PaginatedWishlistResponse> {
  if (!token) {
    const all = readGuestWishlist();
    const start = (params.page - 1) * params.limit;
    const items = all.slice(start, start + params.limit);
    return {
      items,
      total: all.length,
      page: params.page,
      limit: params.limit,
      hasNextPage: start + items.length < all.length,
    };
  }

  const response = await apiGet<unknown>('wishlists', {
    params: { page: params.page, limit: params.limit, status: true },
    headers: buildAuthHeaders(token),
  });

  const items = extractWishlistItems(response);
  const root = isRecord(response) ? response : {};
  const data = isRecord(root.data) ? root.data : root;
  const total = Number(root.count ?? data.total ?? items.length);
  const hasNextPage = params.page * params.limit < total;

  return {
    items,
    total,
    page: params.page,
    limit: params.limit,
    hasNextPage,
  };
}

/**
 * Per Swagger spec, POST /wishlists/toggle accepts an array of { trekId, status }.
 */
export async function toggleWishlist(
  payload: ToggleWishlistPayload,
  token?: string | null
): Promise<unknown> {
  if (!token) {
    return toggleGuestWishlist(payload);
  }

  return apiPost<unknown>(
    'wishlists/toggle',
    [{ trekId: payload.trekId, status: payload.status }],
    { headers: buildAuthHeaders(token) }
  );
}

export async function deleteWishlistItem(
  wishlistId: string,
  token?: string | null
): Promise<unknown> {
  if (!token || isLocalWishlistId(wishlistId)) {
    return removeGuestWishlistItem(wishlistId);
  }

  return apiDelete<unknown>(`wishlists/${encodeURIComponent(wishlistId)}`, {
    headers: buildAuthHeaders(token),
  });
}

export function extractWishlistItems(response: unknown): WishlistItem[] {
  let current: unknown = response;

  for (let i = 0; i < 4; i += 1) {
    if (Array.isArray(current)) {
      return current.filter(isRecord) as unknown as WishlistItem[];
    }
    if (!isRecord(current)) return [];
    if (Array.isArray(current.items)) {
      current = current.items;
      continue;
    }
    if (Array.isArray(current.results)) {
      current = current.results;
      continue;
    }
    if (current.data !== undefined) {
      current = current.data;
      continue;
    }
    return [];
  }

  return Array.isArray(current) ? (current.filter(isRecord) as unknown as WishlistItem[]) : [];
}

export function getWishlistTrekId(item: WishlistItem): string {
  if (typeof item.trekId === 'string') return item.trekId;
  if (isRecord(item.trekId)) {
    const id = item.trekId._id ?? item.trekId.id;
    return typeof id === 'string' ? id : '';
  }
  return '';
}

export function getWishlistTrek(item: WishlistItem): Trek | null {
  if (!isRecord(item.trekId)) return null;
  if (typeof item.trekId._id !== 'string') return null;
  return item.trekId as unknown as Trek;
}
