import { apiGet, apiPost, buildAuthHeaders } from '@/lib/api/api-client';
import type { BookingRecord, TravellerInput } from '@/types/domain';

export interface CreateBookingPayload {
  items: {
    trekId: string;
    trekSlug: string;
    trekName: string;
    departureDate?: string;
    departureId?: string;
    durationDays: number;
    unitPriceInr: number;
    travellers: number;
    offloadBackpack: boolean;
    packageOption: 'base-to-base' | 'transit-hub-pickup';
  }[];
  travellers: TravellerInput[];
  contactEmail: string;
  contactPhone: string;
  policyAcceptedAtIso: string;
  subtotalInr: number;
  gstAmountInr: number;
  totalAmountInr: number;
}

export interface CreateBookingResponse {
  bookingReference: string;
  razorpayOrderId?: string;
  amountPaise?: number;
  currency?: string;
  keyId?: string;
  bookings: BookingRecord[];
}

const LOCAL_BOOKINGS_KEY = 'uc_recent_bookings';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readLocalBookings(): BookingRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_BOOKINGS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BookingRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalBookings(records: BookingRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Fetches authenticated customer's bookings from assumed endpoint GET /bookings/my.
 */
export async function fetchMyBookings(
  token?: string | null,
  signal?: AbortSignal
): Promise<BookingRecord[]> {
  if (!token) return [];
  try {
    const response = await apiGet<unknown>('bookings/my', {
      headers: buildAuthHeaders(token),
      signal,
    });
    const root = isRecord(response) ? response : {};
    const list = Array.isArray(root.data)
      ? root.data
      : Array.isArray(root.bookings)
        ? root.bookings
        : Array.isArray(response)
          ? response
          : [];
    return list as BookingRecord[];
  } catch {
    return readLocalBookings();
  }
}

/**
 * Creates a booking order via assumed endpoint POST /bookings.
 */
export async function createBooking(
  payload: CreateBookingPayload,
  token?: string | null
): Promise<CreateBookingResponse> {
  const response = await apiPost<unknown>('bookings', payload, {
    headers: buildAuthHeaders(token),
  });
  const root = isRecord(response) ? response : {};
  const data = isRecord(root.data) ? root.data : root;
  const bookingReference = String(
    data.bookingReference ?? data.reference ?? data._id ?? data.id ?? ''
  );

  return {
    bookingReference,
    razorpayOrderId: typeof data.razorpayOrderId === 'string' ? data.razorpayOrderId : undefined,
    amountPaise: typeof data.amountPaise === 'number' ? data.amountPaise : undefined,
    currency: typeof data.currency === 'string' ? data.currency : 'INR',
    keyId: typeof data.keyId === 'string' ? data.keyId : undefined,
    bookings: Array.isArray(data.bookings) ? (data.bookings as BookingRecord[]) : [],
  };
}

/**
 * Verifies a Razorpay payment via assumed endpoint POST /payments/razorpay/verify.
 */
export async function verifyRazorpayPayment(
  payload: {
    bookingReference: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  },
  token?: string | null
): Promise<{ verified: boolean; message: string }> {
  const response = await apiPost<unknown>('payments/razorpay/verify', payload, {
    headers: buildAuthHeaders(token),
  });
  const root = isRecord(response) ? response : {};
  return {
    verified: true,
    message: String(root.message ?? 'Payment verified successfully.'),
  };
}
