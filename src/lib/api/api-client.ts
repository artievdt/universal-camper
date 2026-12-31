const DEFAULT_API_BASE_URL = 'https://api-universal.evdtechnology.com/api/v1';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export type ApiRequestOptions = {
  headers?: HeadersInit;
  params?: Record<string, string | number | boolean | null | undefined>;
  signal?: AbortSignal;
  body?: unknown;
  next?: RequestInit['next'];
  cache?: RequestCache;
};

const inFlightGets = new Map<string, Promise<unknown>>();

function buildUrl(endpoint: string, params?: ApiRequestOptions['params']): string {
  const path = endpoint.replace(/^\/+/, '');
  const url = new URL(`${API_BASE_URL}/${path}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

async function executeRequest<T>(
  url: string,
  method: string,
  options: ApiRequestOptions
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');

  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const fetchInit: RequestInit = {
    method,
    headers,
    signal: options.signal,
    body:
      options.body === undefined
        ? undefined
        : options.body instanceof FormData
          ? options.body
          : JSON.stringify(options.body),
    cache: options.cache ?? 'no-store',
  };

  if (options.next) {
    fetchInit.next = options.next;
    delete fetchInit.cache;
  }

  const response = await fetch(url, fetchInit);

  if (!response.ok) {
    let message = `API request failed (${response.status})`;
    let errorData: unknown = undefined;

    try {
      errorData = await response.json();
      const rec = errorData as Record<string, unknown>;
      const firstErr =
        Array.isArray(rec?.errors) && rec.errors[0]
          ? (rec.errors[0] as Record<string, unknown>)?.message
          : undefined;

      const candidate = rec?.message || rec?.error || firstErr;
      if (typeof candidate === 'string' && candidate.trim()) {
        message = candidate.trim();
      } else if (Array.isArray(candidate) && candidate.length > 0) {
        message = candidate.join(', ');
      }
    } catch {
      errorData = undefined;
    }

    throw new ApiError(message, response.status, errorData);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function apiRequest<T>(
  endpoint: string,
  method: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const url = buildUrl(endpoint, options.params);
  const canDedupe = method === 'GET' && !options.signal;

  if (canDedupe) {
    const authHeader = new Headers(options.headers).get('Authorization') ?? '';
    const key = `${url}::${authHeader}`;
    const existing = inFlightGets.get(key);
    if (existing) return existing as Promise<T>;

    const promise = executeRequest<T>(url, method, options).finally(() => {
      inFlightGets.delete(key);
    });
    inFlightGets.set(key, promise);
    return promise;
  }

  return executeRequest<T>(url, method, options);
}

export function buildAuthHeaders(token?: string | null): HeadersInit | undefined {
  if (!token?.trim()) return undefined;
  return { Authorization: `Bearer ${token.trim()}` };
}

export function apiGet<T>(
  endpoint: string,
  options: Omit<ApiRequestOptions, 'body'> = {}
): Promise<T> {
  return apiRequest<T>(endpoint, 'GET', options);
}

export function apiPost<T>(
  endpoint: string,
  body?: unknown,
  options: Omit<ApiRequestOptions, 'body'> = {}
): Promise<T> {
  return apiRequest<T>(endpoint, 'POST', { ...options, body });
}

export function apiPut<T>(
  endpoint: string,
  body?: unknown,
  options: Omit<ApiRequestOptions, 'body'> = {}
): Promise<T> {
  return apiRequest<T>(endpoint, 'PUT', { ...options, body });
}

export function apiPatch<T>(
  endpoint: string,
  body?: unknown,
  options: Omit<ApiRequestOptions, 'body'> = {}
): Promise<T> {
  return apiRequest<T>(endpoint, 'PATCH', { ...options, body });
}

export function apiDelete<T>(
  endpoint: string,
  options: Omit<ApiRequestOptions, 'body'> = {}
): Promise<T> {
  return apiRequest<T>(endpoint, 'DELETE', options);
}
