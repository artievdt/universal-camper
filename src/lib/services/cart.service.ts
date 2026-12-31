import { apiDelete, apiGet, apiPatch, apiPost, buildAuthHeaders } from '@/lib/api/api-client';
import type { Trek } from '@/types/domain';

export const GUEST_CART_STORAGE_KEY = 'uc_guest_cart';

export interface CartItem {
  id: string;
  trekId: string;
  trekSlug: string;
  trekName: string;
  thumbnail: string;
  stateLabel: string;
  grade: string;
  durationDays: number;
  unitPriceInr: number;
  travellers: number;
  departureDate?: string;
  departureId?: string;
  offloadBackpack: boolean;
  packageOption: 'base-to-base' | 'transit-hub-pickup';
  addedAt: string;
}

export interface AddToCartInput {
  trek: Trek;
  travellers?: number;
  departureDate?: string;
  departureId?: string;
  unitPriceInr?: number;
  durationDays?: number;
  offloadBackpack?: boolean;
  packageOption?: 'base-to-base' | 'transit-hub-pickup';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseDurationDays(trek: Trek): number {
  const fromHighlight = trek.highlights?.find((h) =>
    ['days', 'duration'].includes(h.key?.toLowerCase() ?? '')
  )?.value;
  if (fromHighlight) {
    const match = String(fromHighlight).match(/\d+/);
    if (match) return Math.max(1, Number(match[0]));
  }
  const direct = (trek as unknown as Record<string, unknown>).durationDays;
  if (typeof direct === 'number' && direct > 0) return direct;
  return 5;
}

export function resolveTrekPrice(trek: Trek): number {
  const candidates = [
    trek.price,
    trek.startingPriceInr,
    (trek as unknown as Record<string, unknown>).startingPrice,
    (trek as unknown as Record<string, unknown>).discountedPrice,
    (trek as unknown as Record<string, unknown>).basePrice,
  ];
  for (const c of candidates) {
    const n = Number(c);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return 0;
}

export function readGuestCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        isRecord(item) && typeof item.id === 'string' && typeof item.trekId === 'string'
    );
  } catch {
    return [];
  }
}

export function writeGuestCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors.
  }
}

export function clearGuestCart(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

function buildCartItemId(trekId: string, departureDate?: string): string {
  return departureDate ? `${trekId}__${departureDate}` : trekId;
}

function toCartItem(input: AddToCartInput): CartItem {
  const trek = input.trek;
  return {
    id: buildCartItemId(trek._id, input.departureDate),
    trekId: trek._id,
    trekSlug: trek.slugUrl || trek.slug || trek._id,
    trekName: trek.name,
    thumbnail: trek.thumbnail || trek.heroImage || '',
    stateLabel: trek.stateId || trek.region || '',
    grade: trek.grade || '',
    durationDays: input.durationDays ?? parseDurationDays(trek),
    unitPriceInr: input.unitPriceInr ?? resolveTrekPrice(trek),
    travellers: Math.max(1, input.travellers ?? 1),
    departureDate: input.departureDate,
    departureId: input.departureId,
    offloadBackpack: Boolean(input.offloadBackpack),
    packageOption: input.packageOption ?? 'base-to-base',
    addedAt: new Date().toISOString(),
  };
}

function normalizeServerCart(response: unknown): CartItem[] {
  let current: unknown = response;
  for (let i = 0; i < 4; i += 1) {
    if (Array.isArray(current)) {
      return current.filter(isRecord).map((row) => ({
        id: String(row._id ?? row.id ?? row.trekId ?? ''),
        trekId: String(
          isRecord(row.trekId) ? row.trekId._id ?? row.trekId.id ?? '' : row.trekId ?? ''
        ),
        trekSlug: String(
          row.trekSlug ?? (isRecord(row.trekId) ? row.trekId.slugUrl : '') ?? ''
        ),
        trekName: String(
          row.trekName ?? (isRecord(row.trekId) ? row.trekId.name : '') ?? 'Trek'
        ),
        thumbnail: String(
          row.thumbnail ?? (isRecord(row.trekId) ? row.trekId.thumbnail : '') ?? ''
        ),
        stateLabel: String(row.stateLabel ?? ''),
        grade: String(row.grade ?? (isRecord(row.trekId) ? row.trekId.grade : '') ?? ''),
        durationDays: Number(row.durationDays ?? 5),
        unitPriceInr: Number(row.unitPriceInr ?? row.price ?? 0),
        travellers: Math.max(1, Number(row.travellers ?? row.quantity ?? 1)),
        departureDate: typeof row.departureDate === 'string' ? row.departureDate : undefined,
        departureId: typeof row.departureId === 'string' ? row.departureId : undefined,
        offloadBackpack: Boolean(row.offloadBackpack),
        packageOption:
          row.packageOption === 'transit-hub-pickup' ? 'transit-hub-pickup' : 'base-to-base',
        addedAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
      }));
    }
    if (!isRecord(current)) return [];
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
 * Unified Cart Service (Flipkart-style Guest localStorage + Auth API sync).
 * Uses assumed REST paths (/cart, /cart/:id) when authenticated; gracefully
 * falls back to localStorage if the backend does not yet expose /cart endpoints.
 */
export async function fetchCart(token?: string | null): Promise<CartItem[]> {
  if (!token) return readGuestCart();
  try {
    const response = await apiGet<unknown>('cart', { headers: buildAuthHeaders(token) });
    const items = normalizeServerCart(response);
    writeGuestCart(items);
    return items;
  } catch {
    return readGuestCart();
  }
}

export async function addCartItem(
  input: AddToCartInput,
  token?: string | null
): Promise<CartItem[]> {
  const newItem = toCartItem(input);
  const current = readGuestCart();
  const existingIdx = current.findIndex((i) => i.id === newItem.id);
  const nextLocal =
    existingIdx >= 0
      ? current.map((i, idx) =>
          idx === existingIdx
            ? {
                ...i,
                ...newItem,
                travellers: Math.min(20, i.travellers + newItem.travellers),
              }
            : i
        )
      : [newItem, ...current];

  writeGuestCart(nextLocal);

  if (token) {
    try {
      await apiPost<unknown>(
        'cart',
        {
          trekId: newItem.trekId,
          travellers: newItem.travellers,
          departureDate: newItem.departureDate,
          departureId: newItem.departureId,
          offloadBackpack: newItem.offloadBackpack,
          packageOption: newItem.packageOption,
        },
        { headers: buildAuthHeaders(token) }
      );
    } catch {
      // Backend /cart may not be deployed yet; local persistence keeps UX seamless.
    }
  }

  return nextLocal;
}

export async function updateCartItem(
  id: string,
  patch: Partial<Pick<CartItem, 'travellers' | 'offloadBackpack' | 'packageOption' | 'departureDate' | 'departureId'>>,
  token?: string | null
): Promise<CartItem[]> {
  const current = readGuestCart();
  const nextLocal = current.map((item) =>
    item.id === id
      ? {
          ...item,
          ...patch,
          travellers:
            patch.travellers !== undefined
              ? Math.max(1, Math.min(20, patch.travellers))
              : item.travellers,
        }
      : item
  );
  writeGuestCart(nextLocal);

  if (token) {
    try {
      await apiPatch<unknown>(`cart/${encodeURIComponent(id)}`, patch, {
        headers: buildAuthHeaders(token),
      });
    } catch {
      // Keep local update active.
    }
  }

  return nextLocal;
}

export async function removeCartItem(id: string, token?: string | null): Promise<CartItem[]> {
  const nextLocal = readGuestCart().filter((item) => item.id !== id);
  writeGuestCart(nextLocal);

  if (token) {
    try {
      await apiDelete<unknown>(`cart/${encodeURIComponent(id)}`, {
        headers: buildAuthHeaders(token),
      });
    } catch {
      // Keep local removal active.
    }
  }

  return nextLocal;
}

export async function clearCart(token?: string | null): Promise<CartItem[]> {
  clearGuestCart();
  if (token) {
    try {
      await apiDelete<unknown>('cart', { headers: buildAuthHeaders(token) });
    } catch {
      // Keep cleared locally.
    }
  }
  return [];
}

export async function syncGuestCartToServer(token: string): Promise<void> {
  if (!token) return;
  const items = readGuestCart();
  if (items.length === 0) return;
  await Promise.allSettled(
    items.map((item) =>
      apiPost<unknown>(
        'cart',
        {
          trekId: item.trekId,
          travellers: item.travellers,
          departureDate: item.departureDate,
          departureId: item.departureId,
          offloadBackpack: item.offloadBackpack,
          packageOption: item.packageOption,
        },
        { headers: buildAuthHeaders(token) }
      )
    )
  );
}
