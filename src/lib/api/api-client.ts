const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, '');

if (!API_BASE_URL) {
  throw new Error('NEXT_PUBLIC_API_BASE_URL is not configured.');
}

type ApiRequestOptions = {
  headers?: HeadersInit;
  params?: Record<string, string | number | boolean | null | undefined>;
  signal?: AbortSignal;
  body?: unknown;
};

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

async function apiRequest<T>(
  endpoint: string,
  method: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set('Accept', 'application/json');

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(buildUrl(endpoint, options.params), {
    method,
    headers,
    signal: options.signal,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = `API request failed (${response.status})`;

    try {
      const errorData = await response.json();

      message =
        errorData?.message || errorData?.error || errorData?.errors?.[0]?.message || message;
    } catch {
      // Keep default error message.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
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
  return apiRequest<T>(endpoint, 'POST', {
    ...options,
    body,
  });
}

export function apiPut<T>(
  endpoint: string,
  body?: unknown,
  options: Omit<ApiRequestOptions, 'body'> = {}
): Promise<T> {
  return apiRequest<T>(endpoint, 'PUT', {
    ...options,
    body,
  });
}

export function apiPatch<T>(
  endpoint: string,
  body?: unknown,
  options: Omit<ApiRequestOptions, 'body'> = {}
): Promise<T> {
  return apiRequest<T>(endpoint, 'PATCH', {
    ...options,
    body,
  });
}

export function apiDelete<T>(
  endpoint: string,
  options: Omit<ApiRequestOptions, 'body'> = {}
): Promise<T> {
  return apiRequest<T>(endpoint, 'DELETE', options);
}
