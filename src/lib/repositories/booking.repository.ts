import crypto from 'node:crypto';
import type { BookingRecord } from '@/types/domain';

interface OperationsMemoryStore {
  bookings: Map<string, BookingRecord>;
  enquiries: {
    id: string;
    enquiryType: string;
    name: string;
    email: string;
    phone: string;
    destinationOrTrek: string;
    message: string;
    submittedAtIso: string;
  }[];
  careerApplications: {
    id: string;
    roleTitle: string;
    fullName: string;
    email: string;
    phone: string;
    submittedAtIso: string;
  }[];
}

const globalForOps = globalThis as typeof globalThis & {
  __ucOpsStore?: OperationsMemoryStore;
};

function getOpsStore(): OperationsMemoryStore {
  if (!globalForOps.__ucOpsStore) {
    const bookings = new Map<string, BookingRecord>();
    bookings.set('UC-2026-1042', {
      bookingReference: 'UC-2026-1042',
      userId: 'uc-user-demo',
      trekSlug: 'kedarkantha-trek',
      trekName: 'Kedarkantha Trek',
      batchId: 'UC-KDK-2026-12A',
      departureDateIso: '2026-12-20',
      packageOption: 'base-to-base',
      travellerCount: 1,
      offloadBackpack: false,
      travellers: [
        {
          fullName: 'Aarav Sharma',
          age: 29,
          gender: 'Male',
          idType: 'Aadhaar',
          emergencyContactName: 'Meera Sharma',
          emergencyContactPhone: '+91 9811122334',
        },
      ],
      baseAmountInr: 5999,
      gstAmountInr: 300,
      totalAmountInr: 6299,
      policyAcceptedAtIso: '2026-11-12T10:15:00.000Z',
      razorpayOrderId: 'order_demo_kdk1042',
      razorpayPaymentId: 'pay_demo_kdk1042',
      paymentStatus: 'paid',
      paymentMode: 'razorpay-sandbox-mock',
      receiptEmailSent: true,
      createdAtIso: '2026-11-12T10:16:00.000Z',
    });

    globalForOps.__ucOpsStore = {
      bookings,
      enquiries: [],
      careerApplications: [],
    };
  }
  return globalForOps.__ucOpsStore;
}

export function createBookingDraft(record: BookingRecord): BookingRecord {
  const store = getOpsStore();
  store.bookings.set(record.bookingReference, record);
  return record;
}

export function getBookingByReference(reference: string): BookingRecord | null {
  return getOpsStore().bookings.get(reference) ?? null;
}

export function getBookingsForUser(userId: string): BookingRecord[] {
  return Array.from(getOpsStore().bookings.values())
    .filter((b) => b.userId === userId)
    .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
}

export function updateBookingRecord(
  reference: string,
  updates: Partial<BookingRecord>
): BookingRecord | null {
  const store = getOpsStore();
  const existing = store.bookings.get(reference);
  if (!existing) return null;
  const next: BookingRecord = { ...existing, ...updates };
  store.bookings.set(reference, next);
  return next;
}

export function saveEnquiryRecord(input: {
  enquiryType: string;
  name: string;
  email: string;
  phone: string;
  destinationOrTrek: string;
  message: string;
}): string {
  const id = `ENQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  getOpsStore().enquiries.push({
    id,
    ...input,
    submittedAtIso: new Date().toISOString(),
  });
  return id;
}

export function saveCareerApplicationRecord(input: {
  roleTitle: string;
  fullName: string;
  email: string;
  phone: string;
}): string {
  const id = `CAR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  getOpsStore().careerApplications.push({
    id,
    ...input,
    submittedAtIso: new Date().toISOString(),
  });
  return id;
}

export function verifyRazorpayHmacSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  secret: string;
}): boolean {
  const payload = `${params.orderId}|${params.paymentId}`;
  const expected = crypto.createHmac('sha256', params.secret).update(payload).digest('hex');

  const sigBuf = Buffer.from(params.signature);
  const expectedBuf = Buffer.from(expected);
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}
