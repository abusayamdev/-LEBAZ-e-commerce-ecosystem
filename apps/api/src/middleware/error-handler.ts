import type { NextFunction, Request, Response } from 'express';

import { HttpError, errorEnvelope } from '../lib/http-error';
import { getRequestId } from './request-id';

/** 404 fallback — always the standard envelope, never an HTML error page. */
export function notFoundHandler(req: Request, res: Response): void {
  res
    .status(404)
    .json(
      errorEnvelope(getRequestId(res), 'NOT_FOUND', `Route not found: ${req.method} ${req.path}`),
    );
}

/** Central error handler. Unexpected errors are logged (shape only) and returned generically. */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = getRequestId(res);
  if (err instanceof HttpError) {
    res.status(err.status).json(errorEnvelope(requestId, err.code, err.message));
    return;
  }
  if (err && typeof err === 'object' && 'type' in err) {
    const parserError = err as { type?: unknown };
    if (parserError.type === 'entity.too.large') {
      res
        .status(413)
        .json(
          errorEnvelope(requestId, 'PAYLOAD_TOO_LARGE', 'Request body exceeds the allowed size'),
        );
      return;
    }
    if (parserError.type === 'entity.parse.failed') {
      res
        .status(400)
        .json(errorEnvelope(requestId, 'INVALID_JSON', 'Request body must be valid JSON'));
      return;
    }
  }
  console.error(
    JSON.stringify({
      level: 'error',
      message: 'unhandled_error',
      requestId,
      errorName: err instanceof Error ? err.name : 'UnknownError',
    }),
  );
  res.status(500).json(errorEnvelope(requestId, 'INTERNAL_ERROR', 'Internal server error'));
}
