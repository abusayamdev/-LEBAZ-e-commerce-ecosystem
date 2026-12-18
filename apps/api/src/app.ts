import express, { type Express } from 'express';

import { getHealth } from './health';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { getRequestId, requestIdMiddleware } from './middleware/request-id';

/**
 * Express app factory (no listen here — see server.ts).
 * Infrastructure only in this scaffold: request-id, JSON body parsing,
 * structured request logging, /health + /ready, envelope error handling.
 * No business routes yet.
 */
export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());
  app.use(requestIdMiddleware);

  // Structured request log (one JSON line per response; no bodies/secrets).
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      console.log(
        JSON.stringify({
          level: 'info',
          message: 'request',
          requestId: getRequestId(res),
          method: req.method,
          path: req.path,
          status: res.statusCode,
          durationMs: Date.now() - start,
        }),
      );
    });
    next();
  });

  app.get('/health', (_req, res) => {
    res.json(getHealth());
  });

  // Readiness = process up. Database-backed readiness lands with PROMPT-009.
  app.get('/ready', (_req, res) => {
    res.json(getHealth());
  });

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
