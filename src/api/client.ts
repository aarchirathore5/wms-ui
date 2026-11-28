import { tokenStore } from '@/auth/tokenStore';
import { API_BASE_URL } from '@/config';

import { ApiError } from './errors';
import type { TokenRefresh } from './types';

type Method = 'GET' | 'POST' | 'PATCH';
type Query = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  body?: unknown;
  query?: Query;
  signal?: AbortSignal;
  /** Send the access token and transparently refresh it on 401 (default: true). */
  auth?: boolean;
}

function buildUrl(path: string, query?: Query): string {
  const url = new URL(`${API_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function send(method: Method, url: string, options: RequestOptions, accessToken?: string) {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  try {
    return await fetch(url, {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw ApiError.network();
  }
}

// --------------------------------------------------------------------------- //
// Token refresh
// --------------------------------------------------------------------------- //
let refreshInFlight: Promise<string | null> | null = null;

/**
 * Exchange the refresh token for a new access token.
 *
 * Single-flight: if several requests get a 401 at the same time, they all wait
 * for one refresh request instead of each sending their own.
 */
export function refreshAccessToken(rejectedAccess: string | undefined): Promise<string | null> {
  refreshInFlight ??= (async () => {
    const current = tokenStore.getSnapshot();
    if (!current) return null;
    // Someone (this tab or another one) already refreshed: use that token.
    if (current.access !== rejectedAccess) return current.access;

    const response = await send('POST', buildUrl('/api/v1/auth/refresh/'), {
      body: { refresh: current.refresh },
    }).catch(() => null);
    if (!response?.ok) {
      // Refresh tokens are single-use. If another tab used ours first, it has
      // already stored a new pair (tokenStore syncs tabs), so keep the session.
      const latest = tokenStore.getSnapshot();
      if (latest && latest.refresh !== current.refresh) return latest.access;
      // Rejected by the server (4xx): sign out. Network/5xx: keep the session, the next poll retries.
      if (response && response.status < 500) tokenStore.clear();
      return null;
    }
    const data = (await response.json()) as TokenRefresh;
    tokenStore.set({ access: data.access, refresh: data.refresh ?? current.refresh });
    return data.access;
  })().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function request<T>(method: Method, path: string, options: RequestOptions = {}): Promise<T> {
  const url = buildUrl(path, options.query);
  const useAuth = options.auth ?? true;
  const access = useAuth ? tokenStore.getSnapshot()?.access : undefined;

  let response = await send(method, url, options, access);

  if (response.status === 401 && useAuth && access) {
    // `null` means either the refresh token was rejected (the store is already
    // cleared) or the network failed (keep the session; the next poll retries).
    const renewed = await refreshAccessToken(access);
    if (renewed) {
      response = await send(method, url, options, renewed);
      // Unauthorised even with a fresh token: the account was deactivated or its
      // password reset. Clearing the store sends every tab to /login.
      if (response.status === 401) tokenStore.clear();
    }
  }

  if (!response.ok) throw await ApiError.fromResponse(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'body'>) => request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', path, { ...options, body }),
  patch: <T>(path: string, body: unknown, options?: RequestOptions) =>
    request<T>('PATCH', path, { ...options, body }),
};
