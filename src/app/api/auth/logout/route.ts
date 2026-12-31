import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookieHeader, isSameOriginOrAllowed } from '@/lib/auth';

export async function POST(request: NextRequest) {
  if (!isSameOriginOrAllowed(request)) {
    return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
  }

  const response = NextResponse.json({ ok: true });
  response.headers.set('Set-Cookie', clearSessionCookieHeader());
  return response;
}
