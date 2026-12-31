import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, isSameOriginOrAllowed } from '@/lib/auth';
import { calculateBookingPrice } from '@/lib/pricing';
import { getBatchById } from '@/lib/repositories/batch.repository';
import { createBookingDraft, getBookingsForUser } from '@/lib/repositories/booking.repository';
import { getTrekBySlug } from '@/lib/repositories/trek.repository';
import { bookingCreateSchema } from '@/lib/validation';

export async function GET(request: NextRequest) {
  const user = getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }
  const bookings = getBookingsForUser(user.id);
  return NextResponse.json({ bookings });
}

export async function POST(request: NextRequest) {
  if (!isSameOriginOrAllowed(request)) {
    return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
  }

  const user = getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json(
      { error: 'Please sign in before reserving a trek departure.' },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = bookingCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid booking details' },
      { status: 400 }
    );
  }

  const trek = await getTrekBySlug(parsed.data.trekSlug);
  if (!trek) {
    return NextResponse.json({ error: 'Selected trek was not found' }, { status: 404 });
  }

  const batch = await getBatchById(parsed.data.batchId);
  if (!batch || batch.trekSlug !== trek.slug) {
    return NextResponse.json({ error: 'Selected departure batch was not found' }, { status: 404 });
  }

  if (batch.status === 'Full' || batch.availableSeats < parsed.data.travellerCount) {
    return NextResponse.json(
      {
        error: `Only ${batch.availableSeats} seats remain in batch ${batch.batchId}.`,
      },
      { status: 409 }
    );
  }

  if (parsed.data.travellers.length !== parsed.data.travellerCount) {
    return NextResponse.json(
      { error: 'Traveller details must match traveller count.' },
      { status: 400 }
    );
  }

  const unitPriceInr = batch.priceInr ?? trek.startingPriceInr;
  const pricing = calculateBookingPrice({
    unitPriceInr,
    travellerCount: parsed.data.travellerCount,
    durationDays: batch.durationDays,
    offloadBackpack: parsed.data.offloadBackpack,
    packageOption: parsed.data.packageOption,
  });

  if (pricing.totalAmountInr === null) {
    return NextResponse.json(
      {
        error:
          'This expedition has On-Request pricing. Please submit an enquiry for a custom quote.',
      },
      { status: 422 }
    );
  }

  const bookingReference = `UC-${new Date().getFullYear()}-${crypto
    .randomInt(1000, 9999)
    .toString()}`;

  const draft = createBookingDraft({
    bookingReference,
    userId: user.id,
    trekSlug: trek.slug,
    trekName: trek.name,
    batchId: batch.batchId,
    departureDateIso: batch.departureDateIso,
    packageOption: parsed.data.packageOption,
    travellerCount: parsed.data.travellerCount,
    offloadBackpack: parsed.data.offloadBackpack,
    travellers: parsed.data.travellers,
    baseAmountInr: pricing.subtotalInr,
    gstAmountInr: pricing.gstAmountInr,
    totalAmountInr: pricing.totalAmountInr,
    policyAcceptedAtIso: new Date().toISOString(),
    paymentStatus: 'pending',
    paymentMode:
      process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
        ? 'razorpay-live'
        : 'razorpay-sandbox-mock',
    receiptEmailSent: false,
    createdAtIso: new Date().toISOString(),
  });

  return NextResponse.json({ booking: draft, pricing }, { status: 201 });
}
