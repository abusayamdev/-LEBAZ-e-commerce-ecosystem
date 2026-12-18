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

export async function apiFetch<T>(path: string, init: RequestInit = {}, locale = 'bn'): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('x-locale', locale);
  if (init.body && !headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }

  const res = await fetch(`${baseUrl}${path}`, { ...init, headers });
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
