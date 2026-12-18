import { apiFetch, type ApiFetchOptions } from './api';
import { getBearerToken } from './auth-client';

/**
 * Admin API fetch: identical to `apiFetch` but attaches the Bearer session
 * token (AD-22) read from localStorage. Client-only — admin pages are Client
 * Components because the session token lives in localStorage, not a cookie.
 * Authorization is still enforced server-side per request (deny-by-default).
 */
export function adminFetch<T>(path: string, init: ApiFetchOptions = {}, locale = 'bn'): Promise<T> {
  const token = getBearerToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('authorization', `Bearer ${token}`);
  return apiFetch<T>(path, { ...init, headers }, locale);
}
