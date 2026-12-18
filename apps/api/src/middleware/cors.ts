import type { NextFunction, Request, Response } from 'express';

/**
 * Browser CORS for the web storefront/admin (cross-origin to this API).
 *
 * The Bearer session token (AD-22) is sent in the `authorization` header and
 * the fresh token is returned via the `set-auth-token` response header, so the
 * middleware must allow `authorization` and expose `set-auth-token` (plus
 * `x-request-id` for the error envelope). Allowed origins come from
 * `CORS_ORIGINS` (validated env); requests without an `Origin` header
 * (server-to-server, curl, tests) bypass CORS handling entirely.
 */
export function corsMiddleware(
  allowedOrigins: string[],
): (req: Request, res: Response, next: NextFunction) => void {
  const allowed = new Set(allowedOrigins);

  return (req, res, next) => {
    const origin = req.header('origin');
    const isAllowed = origin !== undefined && allowed.has(origin);

    if (isAllowed && origin !== undefined) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      // Cookie-based flows (Better Auth sign-up) can co-exist with Bearer;
      // echoing the exact origin keeps `Allow-Credentials` valid (never `*`).
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Expose-Headers', 'set-auth-token, x-request-id');
    }

    if (req.method === 'OPTIONS') {
      if (isAllowed) {
        res.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS');
        const requestedHeaders = req.header('access-control-request-headers');
        res.setHeader(
          'Access-Control-Allow-Headers',
          requestedHeaders ?? 'content-type, authorization, x-locale, x-request-id',
        );
      }
      // 204 with no allow headers for disallowed origins — the browser blocks.
      res.status(204).end();
      return;
    }

    next();
  };
}
