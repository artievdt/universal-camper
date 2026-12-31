import { NextRequest, NextResponse } from 'next/server';
import { isSameOriginOrAllowed } from '@/lib/auth';
import { saveCareerApplicationRecord } from '@/lib/repositories/booking.repository';
import { careerApplicationSchema } from '@/lib/validation';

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

  const parsed = careerApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const applicationId = saveCareerApplicationRecord({
    roleTitle: parsed.data.roleTitle,
    fullName: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone,
  });

  return NextResponse.json(
    {
      ok: true,
      applicationId,
      message: 'Application received. Our expedition operations team reviews profiles weekly.',
    },
    { status: 201 }
  );
}
