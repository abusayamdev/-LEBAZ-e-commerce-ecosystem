/**
 * Typed fetch wrapper for the LEBAZ Backend API.
 *
 * Conventions (docs/05-api/API-SPECIFICATION.md, still DRAFT until freeze):
 * - Base URL: NEXT_PUBLIC_API_BASE_URL (API origin, no secrets here).
 * - Errors: standard envelope { error: { code, message, requestId } }
 *   surfaced as ApiError so UI can show requestId for support tracing.
 * - Locale: `bn` by default (owner-preferred P-5, proposal) via `x-locale`.
 * This module performs NO business calculations — prices/stock/totals are
 * always whatever the backend returns.
 */

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string;

  constructor(status: number, code: string, message: string, requestId: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

interface ApiErrorBody {
  error?: { code?: string; message?: string; requestId?: string };
}

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

/** Raw binary bodies (image upload) must keep their own Content-Type. */
function isBinaryBody(body: BodyInit): boolean {
  if (typeof FormData !== 'undefined' && body instanceof FormData) return true;
  if (typeof Blob !== 'undefined' && body instanceof Blob) return true;
  return typeof ArrayBuffer !== 'undefined' && body instanceof ArrayBuffer;
}

export interface ApiFetchOptions extends Omit<RequestInit, 'next'> {
  /**
   * Next.js fetch cache control (Server Components only; ignored on client).
   * Catalogue/public GETs: pass `{ next: { revalidate: 60 } }` to cache.
   * Default for everything else is `no-store` — money, cart, order, payment
   * and auth calls must NEVER be cached (see WEB-ARCHITECTURE caching rules).
   */
  next?: { revalidate?: number | false; tags?: string[] };
  cache?: RequestCache;
}

export async function apiFetch<T>(
  path: string,
  init: ApiFetchOptions = {},
  locale = 'bn',
): Promise<T> {
  const { next, cache, ...fetchInit } = init;
  const requestInit: RequestInit = { ...fetchInit, cache: cache ?? 'no-store' };
  if (next) {
    (requestInit as RequestInit & { next?: ApiFetchOptions['next'] }).next = next;
  }
  const headers = new Headers(init.headers);
  headers.set('x-locale', locale);
  if (init.body && !headers.has('content-type') && !isBinaryBody(init.body)) {
    headers.set('content-type', 'application/json');
  }

  const res = await fetch(`${baseUrl}${path}`, { ...requestInit, headers });
  const requestId = res.headers.get('x-request-id') ?? 'unknown';

  if (!res.ok) {
    let code = 'HTTP_ERROR';
    let message = `Request failed (${res.status})`;
    let envelopeRequestId = requestId;
    try {
      const body = (await res.json()) as ApiErrorBody;
      if (body.error?.code) code = body.error.code;
      if (body.error?.message) message = body.error.message;
      if (body.error?.requestId) envelopeRequestId = body.error.requestId;
    } catch {
      // Non-JSON error body — keep generic message + status.
    }
    throw new ApiError(res.status, code, message, envelopeRequestId);
  }

  return (await res.json()) as T;
}
