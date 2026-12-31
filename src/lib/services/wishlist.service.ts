import { apiGet, apiPost, apiDelete } from '@/lib/api/api-client';
import type { Trek } from '@/types/domain';

export const GUEST_WISHLIST_STORAGE_KEY = 'uc_guest_wishlist';
const LOCAL_WISHLIST_PREFIX = 'local-';

export interface WishlistItem {
  _id: string;
  trekId: string | Trek;
  status?: boolean;
}

export interface ToggleWishlistPayload {
  trekId: string;
  status: boolean;
  /** Used when saving to localStorage for logged-out users. */
  trek?: Trek;
}

/* -------------------------------------------------------------------------- */
/* Auth Header Helper                                                         */
/* -------------------------------------------------------------------------- */

function buildAuthHeaders(token?: string | null): HeadersInit | undefined {
  if (!token) {
    return undefined;
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

/* -------------------------------------------------------------------------- */
/* Guest (localStorage) Wishlist Helpers                                      */
/* -------------------------------------------------------------------------- */

export function isLocalWishlistId(wishlistId: string): boolean {
  return wishlistId.startsWith(LOCAL_WISHLIST_PREFIX);
}

export function readGuestWishlist(): WishlistItem[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(GUEST_WISHLIST_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isRecord).filter((item) => {
      const id = item._id;
      return typeof id === 'string' && item.trekId !== undefined;
    }) as unknown as WishlistItem[];
  } catch {
    return [];
  }
}

function writeGuestWishlist(items: WishlistItem[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(GUEST_WISHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

export function clearGuestWishlist(): void {
  if (typeof window === 'undefined') {
    return;
  }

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

/**
 * Syncs any treks saved in localStorage while logged out to the authenticated
 * user's server wishlist, then clears localStorage on success.
 */
export async function syncGuestWishlistToServer(token: string): Promise<void> {
  if (!token) {
    return;
  }

  const guestItems = readGuestWishlist();
  if (guestItems.length === 0) {
    return;
  }

  const headers = buildAuthHeaders(token);
  const results = await Promise.allSettled(
    guestItems
      .map((item) => getWishlistTrekId(item))
      .filter(Boolean)
      .map((trekId) => apiPost<unknown>('/wishlists/toggle', { trekId, status: true }, { headers }))
  );

  const failedItems = guestItems.filter((_, index) => results[index]?.status === 'rejected');
  if (failedItems.length === 0) {
    clearGuestWishlist();
  } else {
    writeGuestWishlist(failedItems);
  }
}

/* -------------------------------------------------------------------------- */
/* Unified Wishlist API (with token -> backend, without token -> localStorage)*/
/* -------------------------------------------------------------------------- */

export async function fetchWishlist(token?: string | null): Promise<WishlistItem[]> {
  if (!token) {
    return readGuestWishlist();
  }

  const response = await apiGet<unknown>('/wishlists', {
    headers: buildAuthHeaders(token),
  });

  return extractWishlistItems(response);
}

export async function toggleWishlist(
  payload: ToggleWishlistPayload,
  token?: string | null
): Promise<unknown> {
  if (!token) {
    return toggleGuestWishlist(payload);
  }

  return apiPost<unknown>(
    '/wishlists/toggle',
    {
      trekId: payload.trekId,
      status: payload.status,
    },
    {
      headers: buildAuthHeaders(token),
    }
  );
}

export async function deleteWishlistItem(
  wishlistId: string,
  token?: string | null
): Promise<unknown> {
  if (!token || isLocalWishlistId(wishlistId)) {
    return removeGuestWishlistItem(wishlistId);
  }

  return apiDelete<unknown>(`/wishlists/${wishlistId}`, {
    headers: buildAuthHeaders(token),
  });
}

/* -------------------------------------------------------------------------- */
/* Response Helpers                                                           */
/* -------------------------------------------------------------------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function extractWishlistItems(response: unknown): WishlistItem[] {
  let current: unknown = response;

  // Supports common response structures:
  // [] | { data: [] } | { data: { items: [] } } | { items: [] }
  for (let i = 0; i < 4; i += 1) {
    if (Array.isArray(current)) {
      return current.filter(isRecord) as unknown as WishlistItem[];
    }

    if (!isRecord(current)) {
      return [];
    }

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
  if (typeof item.trekId === 'string') {
    return item.trekId;
  }

  if (isRecord(item.trekId)) {
    const id = item.trekId._id ?? item.trekId.id;

    return typeof id === 'string' ? id : '';
  }

  return '';
}

export function getWishlistTrek(item: WishlistItem): Trek | null {
  if (!isRecord(item.trekId)) {
    return null;
  }

  // API is expected to populate trekId with trek details;
  // guest localStorage items store the Trek object directly.
  const trek = item.trekId;

  if (typeof trek._id !== 'string') {
    return null;
  }

  return trek as unknown as Trek;
}
