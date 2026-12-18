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

export interface UploadedImage {
  providerId: string;
  url: string;
  displayUrl: string;
  thumbUrl?: string;
  mediumUrl?: string;
  width?: number;
  height?: number;
}

/**
 * Upload one product image through the backend (AD-25). The browser sends the
 * raw file to the API, which validates it and proxies to ImgBB with the
 * server-held key — the key never touches the client.
 */
export async function uploadAdminImage(file: File, locale = 'bn'): Promise<UploadedImage> {
  const result = await adminFetch<{ image: UploadedImage }>(
    '/admin/catalog/uploads',
    {
      method: 'POST',
      headers: { 'content-type': file.type || 'application/octet-stream' },
      body: file,
    },
    locale,
  );
  return result.image;
}
