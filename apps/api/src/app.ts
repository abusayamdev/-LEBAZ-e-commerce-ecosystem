import express, { type Express } from 'express';
import { toNodeHandler } from 'better-auth/node';

import { getHealth } from './health';
import type { Auth } from './lib/auth';
import { corsMiddleware } from './middleware/cors';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { getRequestId, requestIdMiddleware } from './middleware/request-id';
import { securityHeadersMiddleware } from './middleware/security-headers';
import { registerCatalogRoutes } from './modules/catalog/catalog.routes';
import { registerCartRoutes } from './modules/cart/cart.routes';
import { registerIdentityRoutes } from './modules/identity/identity.routes';
import { registerInventoryRoutes } from './modules/inventory/inventory.routes';
import { registerPricingRoutes } from './modules/pricing/pricing.routes';
import { registerOrderRoutes } from './modules/orders/orders.routes';
import { registerOrderAdminRoutes } from './modules/orders/orders-admin.routes';

/**
 * Express app factory (no listen here — see server.ts).
 * Infrastructure only in this scaffold: request-id, JSON body parsing,
 * structured request logging, /health + /ready, envelope error handling.
 * No business routes yet.
 */
export function createApp(
  options: {
    auth?: Auth;
    corsOrigins?: readonly string[] | ((origin: string) => boolean);
  } = {},
): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeadersMiddleware);
  app.use(requestIdMiddleware);

  // Log metadata only; request bodies, credentials, and provider payloads are
  // deliberately excluded from application logs.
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
  app.use(corsMiddleware(options.corsOrigins));

  // Better Auth handler MUST be mounted before body parsing (it reads the
  // raw request stream itself) — official Express integration pattern.
  if (options.auth) {
    app.all('/api/auth/*', toNodeHandler(options.auth) as never);
  }
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json(getHealth());
  });

  // Readiness = process up. Database-backed readiness lands with PROMPT-009.
  app.get('/ready', (_req, res) => {
    res.json(getHealth());
  });

  if (options.auth) {
    registerIdentityRoutes(app, options.auth);
    registerCatalogRoutes(app, options.auth);
    registerCartRoutes(app, options.auth);
    registerInventoryRoutes(app, options.auth);
    registerPricingRoutes(app, options.auth);
    registerOrderRoutes(app, options.auth);
    registerOrderAdminRoutes(app, options.auth);
  }

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
