import { apiGet, apiPatch, apiPost, buildAuthHeaders } from '@/lib/api/api-client';
import type { UserProfile } from '@/types/domain';

export interface LoginPayload {
  identifier: string;
  password: string;
  accountType?: 'Customer' | 'Staff';
}

export interface SignupPayload {
  name: string;
  phone: string;
  email: string;
  password: string;
  nationality?: 'INDIAN' | 'FOREIGNER';
  state?: { stateId?: number; name: string; iso2?: string };
  city?: { cityId?: number; name: string };
}

export interface UpdateProfilePayload {
  name?: string;
  mobile?: string;
  email?: string;
  nationality?: string;
  state?: { stateId?: number; name: string; iso2?: string };
  city?: { cityId?: number; name: string };
  profileImage?: string;
}

export interface AuthSessionResult {
  user: UserProfile;
  accessToken: string;
  refreshToken?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeUser(raw: unknown, fallback?: Partial<UserProfile>): UserProfile {
  const rec = isRecord(raw) ? raw : {};
  const id =
    asString(rec._id) || asString(rec.id) || asString(rec.customerId) || fallback?.id || 'customer';
  const fullName =
    asString(rec.name) ||
    asString(rec.fullName) ||
    fallback?.fullName ||
    asString(rec.email).split('@')[0] ||
    'Trekker';
  const email = asString(rec.email) || fallback?.email || '';
  const phone = asString(rec.phone) || asString(rec.mobile) || fallback?.phone || '';
  const cityRec = isRecord(rec.city) ? rec.city : null;
  const city = asString(rec.city) || (cityRec ? asString(cityRec.name) : '') || fallback?.city;

  return {
    id,
    fullName,
    email,
    phone,
    authProvider: fallback?.authProvider || 'email-otp',
    emergencyContactName: asString(rec.emergencyContactName) || fallback?.emergencyContactName || '',
    emergencyContactPhone:
      asString(rec.emergencyContactPhone) || fallback?.emergencyContactPhone || '',
    bloodGroup: asString(rec.bloodGroup) || fallback?.bloodGroup,
    city,
  };
}

function extractAuthSession(
  response: unknown,
  fallback?: Partial<UserProfile>
): AuthSessionResult {
  const root = isRecord(response) ? response : {};
  const data = isRecord(root.data) ? root.data : root;
  const tokens = isRecord(data.tokens) ? data.tokens : {};

  const accessToken =
    asString(data.accessToken) ||
    asString(data.token) ||
    asString(tokens.accessToken) ||
    asString(tokens.token) ||
    asString(root.accessToken) ||
    asString(root.token);

  const refreshToken =
    asString(data.refreshToken) ||
    asString(tokens.refreshToken) ||
    asString(root.refreshToken) ||
    undefined;

  const userCandidate =
    data.user ?? data.customer ?? data.profile ?? data.staff ?? root.user ?? root.customer ?? data;

  return {
    user: normalizeUser(userCandidate, fallback),
    accessToken,
    refreshToken,
  };
}

/**
 * Customer Login
 * POST /api/v1/auth/login
 */
export async function loginCustomer(payload: LoginPayload): Promise<AuthSessionResult> {
  const response = await apiPost<unknown>('auth/login', {
    identifier: payload.identifier.trim(),
    password: payload.password,
    accountType: payload.accountType ?? 'Customer',
  });

  const session = extractAuthSession(response, {
    email: payload.identifier.includes('@') ? payload.identifier.trim() : '',
    phone: payload.identifier.includes('@') ? '' : payload.identifier.trim(),
  });

  if (!session.accessToken) {
    throw new Error('Login succeeded, but no access token was returned by the server.');
  }

  return session;
}

/**
 * Customer Signup / Registration
 * POST /api/v1/customers/signup
 */
export async function signupCustomer(payload: SignupPayload): Promise<{
  message: string;
  user: UserProfile;
  accessToken?: string;
  refreshToken?: string;
}> {
  const response = await apiPost<unknown>('customers/signup', {
    name: payload.name.trim(),
    phone: payload.phone.trim(),
    email: payload.email.trim(),
    password: payload.password,
    nationality: payload.nationality ?? 'INDIAN',
    ...(payload.state ? { state: payload.state } : {}),
    ...(payload.city ? { city: payload.city } : {}),
  });

  const root = isRecord(response) ? response : {};
  const session = extractAuthSession(response, {
    fullName: payload.name.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    city: payload.city?.name,
  });

  return {
    message: asString(root.message) || 'Account created successfully.',
    user: session.user,
    accessToken: session.accessToken || undefined,
    refreshToken: session.refreshToken,
  };
}

/**
 * Update Logged-in Customer Profile
 * PATCH /api/v1/customers/profile
 */
export async function updateCustomerProfile(
  payload: UpdateProfilePayload,
  token: string
): Promise<UserProfile> {
  const response = await apiPatch<unknown>('customers/profile', payload, {
    headers: buildAuthHeaders(token),
  });
  const root = isRecord(response) ? response : {};
  const userCandidate = root.data ?? root.customer ?? root.user ?? root;
  return normalizeUser(userCandidate, {
    fullName: payload.name,
    email: payload.email,
    phone: payload.mobile,
    city: payload.city?.name,
  });
}

/**
 * Refresh Access Token
 * POST /api/v1/auth/refresh-token
 */
export async function refreshAuthToken(refreshToken: string): Promise<AuthSessionResult> {
  const response = await apiPost<unknown>('auth/refresh-token', { refreshToken });
  return extractAuthSession(response);
}

/**
 * Forgot / Reset Password
 * POST /api/v1/auth/forget-password
 */
export async function resetPassword(identifier: string, newPassword: string): Promise<string> {
  const response = await apiPost<unknown>('auth/forget-password', {
    identifier: identifier.trim(),
    newPassword,
  });
  const root = isRecord(response) ? response : {};
  return asString(root.message) || 'Password updated successfully.';
}

/**
 * Logout
 * POST /api/v1/auth/logout
 */
export async function logoutAccount(token?: string | null): Promise<void> {
  if (!token) return;
  try {
    await apiPost<unknown>('auth/logout', undefined, {
      headers: buildAuthHeaders(token),
    });
  } catch {
    // Always clear client session state even if remote logout returns non-2xx.
  }
}

/**
 * Fetch Current Profile (uses /auth/me)
 * GET /api/v1/auth/me
 */
export async function fetchCurrentProfile(token: string): Promise<UserProfile | null> {
  try {
    const response = await apiGet<unknown>('auth/me', {
      headers: buildAuthHeaders(token),
    });
    const root = isRecord(response) ? response : {};
    const data = isRecord(root.data) ? root.data : root;
    const candidate = data.user ?? data.customer ?? data.staff ?? data;
    return normalizeUser(candidate);
  } catch {
    return null;
  }
}
