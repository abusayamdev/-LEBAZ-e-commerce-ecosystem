import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

/** Attach a per-request id (echoed as `x-request-id`) for log/error correlation. */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.header('x-request-id');
  const id = incoming && incoming.length <= 128 ? incoming : randomUUID();
  res.locals.requestId = id;
  res.setHeader('x-request-id', id);
  next();
}

export function getRequestId(res: Response): string {
  const id = res.locals.requestId;
  return typeof id === 'string' && id.length > 0 ? id : 'unknown';
}
