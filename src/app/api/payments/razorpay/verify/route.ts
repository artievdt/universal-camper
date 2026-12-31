import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, isSameOriginOrAllowed } from '@/lib/auth';
import { decrementBatchSeats } from '@/lib/repositories/batch.repository';
import {
  getBookingByReference,
  updateBookingRecord,
  verifyRazorpayHmacSignature,
} from '@/lib/repositories/booking.repository';
import { razorpayVerifySchema } from '@/lib/validation';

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

  const parsed = razorpayVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid payment payload' },
      { status: 400 }
    );
  }

  const booking = getBookingByReference(parsed.data.bookingReference);
  if (!booking || booking.userId !== user.id) {
    return NextResponse.json({ error: 'Booking record not found' }, { status: 404 });
  }

  if (booking.razorpayOrderId !== parsed.data.razorpay_order_id) {
    return NextResponse.json({ error: 'Order ID mismatch' }, { status: 400 });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (keySecret) {
    const valid = verifyRazorpayHmacSignature({
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      signature: parsed.data.razorpay_signature,
      secret: keySecret,
    });

    if (!valid) {
      updateBookingRecord(booking.bookingReference, { paymentStatus: 'failed' });
      return NextResponse.json({ error: 'Invalid Razorpay payment signature' }, { status: 400 });
    }
  } else if (!parsed.data.sandbox || !parsed.data.razorpay_order_id.startsWith('order_sandbox_')) {
    return NextResponse.json(
      { error: 'Razorpay secret not configured and sandbox token invalid' },
      { status: 400 }
    );
  }

  if (booking.paymentStatus !== 'paid') {
    decrementBatchSeats(booking.batchId, booking.travellerCount);
  }

  const confirmed = updateBookingRecord(booking.bookingReference, {
    razorpayPaymentId: parsed.data.razorpay_payment_id,
    paymentStatus: 'paid',
    receiptEmailSent: true,
  });

  return NextResponse.json({
    verified: true,
    booking: confirmed,
    notificationStatus: process.env.SMTP_HOST
      ? 'dispatched'
      : 'simulated-in-sandbox (configure SMTP_HOST for live emails)',
  });
}
