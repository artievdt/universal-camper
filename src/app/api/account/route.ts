import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, isSameOriginOrAllowed, updateUserProfile } from '@/lib/auth';
import { getBookingsForUser } from '@/lib/repositories/booking.repository';
import { profileUpdateSchema } from '@/lib/validation';

export async function GET(request: NextRequest) {
  const user = getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const bookings = getBookingsForUser(user.id);
  return NextResponse.json({ user, bookings });
}

export async function PATCH(request: NextRequest) {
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

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const updated = updateUserProfile(user.id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: 'Account not found' }, { status: 404 });
  }

  return NextResponse.json({ user: updated });
}
