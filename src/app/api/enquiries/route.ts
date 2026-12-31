import { NextRequest, NextResponse } from 'next/server';
import { isSameOriginOrAllowed } from '@/lib/auth';
import { saveEnquiryRecord } from '@/lib/repositories/booking.repository';
import { enquirySchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  if (!isSameOriginOrAllowed(request)) {
    return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const referenceId = saveEnquiryRecord({
    enquiryType: parsed.data.enquiryType,
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    destinationOrTrek: parsed.data.destinationOrTrek || 'General',
    message: parsed.data.message,
  });

  return NextResponse.json(
    {
      ok: true,
      referenceId,
      message: 'Enquiry logged. Our operations desk will respond within 1 business day.',
    },
    { status: 201 }
  );
}
