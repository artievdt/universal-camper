import { NextRequest, NextResponse } from 'next/server';
import { createOtpChallenge, isSameOriginOrAllowed } from '@/lib/auth';
import { otpRequestSchema } from '@/lib/validation';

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

  const parsed = otpRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const result = createOtpChallenge(parsed.data.channel, parsed.data.identifier);
  return NextResponse.json({
    ok: true,
    channel: parsed.data.channel,
    expiresInSeconds: result.expiresInSeconds,
    sandboxOtpHint: result.sandboxOtpHint,
    message: result.sandboxOtpHint
      ? 'Sandbox verification code issued (SMTP/SMS gateway not configured).'
      : 'Verification code dispatched.',
  });
}
