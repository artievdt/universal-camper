import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, isSameOriginOrAllowed } from '@/lib/auth';
import { getBookingByReference, updateBookingRecord } from '@/lib/repositories/booking.repository';
import { razorpayOrderCreateSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  if (!isSameOriginOrAllowed(request)) {
    return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
  }

  const user = getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = razorpayOrderCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Booking reference is required' }, { status: 400 });
  }

  const booking = getBookingByReference(parsed.data.bookingReference);
  if (!booking || booking.userId !== user.id) {
    return NextResponse.json({ error: 'Booking record not found' }, { status: 404 });
  }

  if (booking.totalAmountInr === null) {
    return NextResponse.json(
      { error: 'On-request booking cannot create Razorpay order' },
      { status: 422 }
    );
  }

  const amountPaise = booking.totalAmountInr * 100;
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (keyId && keySecret) {
    try {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: booking.bookingReference,
          notes: {
            trekSlug: booking.trekSlug,
            batchId: booking.batchId,
          },
        }),
      });

      if (!rzpResponse.ok) {
        const errText = await rzpResponse.text();
        return NextResponse.json(
          { error: `Razorpay order creation failed: ${errText}` },
          { status: 502 }
        );
      }

      const order = (await rzpResponse.json()) as { id: string; amount: number; currency: string };
      updateBookingRecord(booking.bookingReference, { razorpayOrderId: order.id });

      return NextResponse.json({
        mode: 'razorpay-live',
        keyId,
        orderId: order.id,
        amountPaise: order.amount,
        currency: order.currency,
        bookingReference: booking.bookingReference,
      });
    } catch {
      return NextResponse.json({ error: 'Unable to reach Razorpay Orders API' }, { status: 502 });
    }
  }

  const sandboxOrderId = `order_sandbox_${crypto.randomBytes(6).toString('hex')}`;
  updateBookingRecord(booking.bookingReference, {
    razorpayOrderId: sandboxOrderId,
    paymentMode: 'razorpay-sandbox-mock',
  });

  return NextResponse.json({
    mode: 'razorpay-sandbox-mock',
    keyId: 'rzp_sandbox_unconfigured',
    orderId: sandboxOrderId,
    amountPaise,
    currency: 'INR',
    bookingReference: booking.bookingReference,
  });
}
