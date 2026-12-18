import type { NextFunction, Request, Response } from 'express';

import { HttpError } from '../lib/http-error';

const ALLOWED_METHODS = 'GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS';
const ALLOWED_METHOD_SET = new Set(ALLOWED_METHODS.split(','));
const ALLOWED_HEADERS = new Set([
  'authorization',
  'content-type',
  'idempotency-key',
  'x-request-id',
]);

function appendVary(res: Response, value: string): void {
  const current = res.getHeader('Vary');
  const values = current
    ? String(current)
        .split(',')
        .map((entry) => entry.trim())
    : [];
  if (!values.some((entry) => entry.toLowerCase() === value.toLowerCase())) {
    values.push(value);
  }
  res.setHeader('Vary', values.join(', '));
}

/**
 * Enforce the configured browser-origin allowlist without enabling credentialed
 * cross-origin cookies while the web/Flutter auth transport decision is open.
 */
export function corsMiddleware(
  allowedOrigins: readonly string[] | ((origin: string) => boolean) = [],
) {
  const allowlist = Array.isArray(allowedOrigins) ? new Set(allowedOrigins) : undefined;
  const isAllowed = (origin: string): boolean =>
    allowlist ? allowlist.has(origin) : (allowedOrigins as (origin: string) => boolean)(origin);

  return (req: Request, res: Response, next: NextFunction): void => {
    appendVary(res, 'Origin');
    const origin = req.header('origin');

    if (origin) {
      if (!isAllowed(origin)) {
        next(new HttpError(403, 'CORS_ORIGIN_DENIED', 'Origin is not allowed'));
        return;
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Expose-Headers', 'X-Request-Id');
    }

    if (req.method !== 'OPTIONS') {
      next();
      return;
    }

    if (!origin) {
      next(new HttpError(400, 'CORS_ORIGIN_REQUIRED', 'Origin is required for preflight requests'));
      return;
    }

    const requestedHeaders = (req.header('access-control-request-headers') ?? '')
      .split(',')
      .map((header) => header.trim().toLowerCase())
      .filter(Boolean);
    const requestedMethod = req.header('access-control-request-method')?.toUpperCase();
    if (!requestedMethod || !ALLOWED_METHOD_SET.has(requestedMethod)) {
      next(new HttpError(403, 'CORS_METHOD_DENIED', 'Requested method is not allowed'));
      return;
    }
    if (requestedHeaders.some((header) => !ALLOWED_HEADERS.has(header))) {
      next(new HttpError(403, 'CORS_HEADERS_DENIED', 'Requested headers are not allowed'));
      return;
    }

    res.setHeader('Access-Control-Allow-Methods', ALLOWED_METHODS);
    res.setHeader('Access-Control-Allow-Headers', [...ALLOWED_HEADERS].join(', '));
    res.status(204).end();
  };
}
