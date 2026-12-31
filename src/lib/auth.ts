import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import type { UserProfile } from '@/types/domain';

export const SESSION_COOKIE_NAME = 'uc_session';

interface SessionPayload {
  userId: string;
  email: string;
  exp: number;
}

interface OtpChallenge {
  channel: 'email' | 'phone';
  identifier: string;
  code: string;
  expiresAt: number;
  attempts: number;
}

interface AuthMemoryStore {
  ephemeralSecret: string;
  usersById: Map<string, UserProfile>;
  userIdByIdentifier: Map<string, string>;
  otps: Map<string, OtpChallenge>;
}

const globalForAuth = globalThis as typeof globalThis & {
  __ucAuthStore?: AuthMemoryStore;
};

function getAuthStore(): AuthMemoryStore {
  if (!globalForAuth.__ucAuthStore) {
    const store: AuthMemoryStore = {
      ephemeralSecret: crypto.randomBytes(32).toString('hex'),
      usersById: new Map(),
      userIdByIdentifier: new Map(),
      otps: new Map(),
    };

    const demoUser: UserProfile = {
      id: 'uc-user-demo',
      fullName: 'Aarav Sharma',
      email: 'trekker@universalcamper.org',
      phone: '+91 9876543210',
      authProvider: 'email-otp',
      emergencyContactName: 'Meera Sharma',
      emergencyContactPhone: '+91 9811122334',
      bloodGroup: 'O+',
      city: 'New Delhi',
    };
    store.usersById.set(demoUser.id, demoUser);
    store.userIdByIdentifier.set(demoUser.email.toLowerCase(), demoUser.id);
    store.userIdByIdentifier.set(normalizePhone(demoUser.phone), demoUser.id);

    globalForAuth.__ucAuthStore = store;
  }
  return globalForAuth.__ucAuthStore;
}

function getSigningSecret(): string {
  return process.env.SESSION_SECRET || getAuthStore().ephemeralSecret;
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function normalizeIdentifier(channel: 'email' | 'phone', identifier: string): string {
  return channel === 'email' ? identifier.trim().toLowerCase() : normalizePhone(identifier);
}

export function signSessionToken(user: UserProfile): string {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  const expected = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (!payload.userId || !payload.exp || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getAuthenticatedUser(request: NextRequest): UserProfile | null {
  const authHeader = request.headers.get('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const cookieToken = request.cookies.get(SESSION_COOKIE_NAME)?.value ?? null;

  const payload = verifySessionToken(bearerToken || cookieToken);
  if (!payload) return null;

  const store = getAuthStore();
  return store.usersById.get(payload.userId) ?? null;
}

export function createSessionCookieHeader(token: string): string {
  const maxAge = 60 * 60 * 24 * 7;
  return `${SESSION_COOKIE_NAME}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`;
}

export function clearSessionCookieHeader(): string {
  return `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`;
}

export function isSameOriginOrAllowed(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!host) return true;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function createOtpChallenge(
  channel: 'email' | 'phone',
  identifier: string
): {
  expiresInSeconds: number;
  sandboxOtpHint?: string;
} {
  const store = getAuthStore();
  const key = `${channel}:${normalizeIdentifier(channel, identifier)}`;
  const isProductionMessagingConfigured = Boolean(
    process.env.SMTP_HOST || process.env.SMS_PROVIDER_KEY
  );
  const code = isProductionMessagingConfigured
    ? String(crypto.randomInt(100000, 999999))
    : '485230';

  store.otps.set(key, {
    channel,
    identifier: normalizeIdentifier(channel, identifier),
    code,
    expiresAt: Date.now() + 1000 * 60 * 10,
    attempts: 0,
  });

  return {
    expiresInSeconds: 600,
    sandboxOtpHint: isProductionMessagingConfigured ? undefined : code,
  };
}

export function verifyOtpChallenge(
  channel: 'email' | 'phone',
  identifier: string,
  otp: string,
  fullName?: string
): { user: UserProfile } | { error: string } {
  const store = getAuthStore();
  const normalized = normalizeIdentifier(channel, identifier);
  const key = `${channel}:${normalized}`;
  const challenge = store.otps.get(key);

  if (!challenge) {
    return { error: 'Verification code expired or not requested. Please request a new code.' };
  }
  if (challenge.expiresAt < Date.now()) {
    store.otps.delete(key);
    return { error: 'Verification code has expired. Please request a fresh code.' };
  }
  challenge.attempts += 1;
  if (challenge.attempts > 5) {
    store.otps.delete(key);
    return { error: 'Too many incorrect attempts. Request a new verification code.' };
  }
  if (challenge.code !== otp.trim()) {
    return { error: 'Invalid 6-digit verification code.' };
  }

  store.otps.delete(key);

  const existingId = store.userIdByIdentifier.get(normalized);
  if (existingId && store.usersById.get(existingId)) {
    return { user: store.usersById.get(existingId)! };
  }

  const userId = `uc-user-${crypto.randomBytes(5).toString('hex')}`;
  const inferredName =
    fullName?.trim() ||
    (channel === 'email' ? identifier.split('@')[0]?.replace(/[._-]/g, ' ') : 'Mountain Trekker') ||
    'Mountain Trekker';

  const newUser: UserProfile = {
    id: userId,
    fullName: inferredName.replace(/\b\w/g, (ch) => ch.toUpperCase()),
    email: channel === 'email' ? normalized : `${normalized}@phone.universalcamper.local`,
    phone: channel === 'phone' ? identifier.trim() : '+91 8777208318',
    authProvider: channel === 'email' ? 'email-otp' : 'phone-otp',
    emergencyContactName: 'Pending Emergency Contact',
    emergencyContactPhone: '+91 8777208318',
    city: '',
    bloodGroup: '',
  };

  store.usersById.set(newUser.id, newUser);
  store.userIdByIdentifier.set(normalized, newUser.id);
  return { user: newUser };
}

export function findOrCreateGoogleUser(email: string, fullName: string): UserProfile {
  const store = getAuthStore();
  const normalized = email.trim().toLowerCase();
  const existingId = store.userIdByIdentifier.get(normalized);
  if (existingId && store.usersById.get(existingId)) {
    return store.usersById.get(existingId)!;
  }

  const newUser: UserProfile = {
    id: `uc-user-${crypto.randomBytes(5).toString('hex')}`,
    fullName: fullName.trim(),
    email: normalized,
    phone: '+91 8777208318',
    authProvider: 'google',
    emergencyContactName: 'Pending Emergency Contact',
    emergencyContactPhone: '+91 8777208318',
    city: '',
    bloodGroup: '',
  };
  store.usersById.set(newUser.id, newUser);
  store.userIdByIdentifier.set(normalized, newUser.id);
  return newUser;
}

export function updateUserProfile(
  userId: string,
  updates: Partial<Omit<UserProfile, 'id' | 'email' | 'authProvider'>>
): UserProfile | null {
  const store = getAuthStore();
  const current = store.usersById.get(userId);
  if (!current) return null;
  const next: UserProfile = { ...current, ...updates };
  store.usersById.set(userId, next);
  return next;
}
