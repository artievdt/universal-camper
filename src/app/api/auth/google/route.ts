import { NextRequest, NextResponse } from 'next/server';
import {
  createSessionCookieHeader,
  findOrCreateGoogleUser,
  isSameOriginOrAllowed,
  signSessionToken,
} from '@/lib/auth';
import { googleAuthSchema } from '@/lib/validation';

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

  const parsed = googleAuthSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const user = findOrCreateGoogleUser(parsed.data.email, parsed.data.fullName);
  const token = signSessionToken(user);

  const response = NextResponse.json({
    user,
    token,
    mode: process.env.GOOGLE_CLIENT_ID ? 'google-oauth' : 'google-sandbox',
  });
  response.headers.set('Set-Cookie', createSessionCookieHeader(token));
  return response;
}
