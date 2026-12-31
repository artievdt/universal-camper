import { NextRequest, NextResponse } from 'next/server';
import {
  createSessionCookieHeader,
  isSameOriginOrAllowed,
  signSessionToken,
  verifyOtpChallenge,
} from '@/lib/auth';
import { otpVerifySchema } from '@/lib/validation';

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

  const parsed = otpVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const result = verifyOtpChallenge(
    parsed.data.channel,
    parsed.data.identifier,
    parsed.data.otp,
    parsed.data.fullName
  );

  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  const token = signSessionToken(result.user);
  const response = NextResponse.json({
    user: result.user,
    token,
  });
  response.headers.set('Set-Cookie', createSessionCookieHeader(token));
  return response;
}
