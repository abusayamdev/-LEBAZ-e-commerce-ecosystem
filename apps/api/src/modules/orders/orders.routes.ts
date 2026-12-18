import type { Express } from 'express';
import { z } from 'zod';

import type { Auth } from '../../lib/auth';
import { HttpError } from '../../lib/http-error';
import { makeRequireAuth } from '../../middleware/require-permission';
import { getRequestId } from '../../middleware/request-id';
import { type AuthenticatedRequest } from '../identity/identity.service';
import { placeOrder } from './orders.service';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);

export function registerOrderRoutes(app: Express, auth: Auth): void {
  const requireAuth = makeRequireAuth(auth);
  app.post('/orders', requireAuth, async (req, res, next) => {
    try {
      const parsed = z
        .strictObject({
          addressId: objectId,
          paymentMethod: z.enum(['cod', 'prepaid']),
          couponCode: z.string().trim().min(1).max(32).optional(),
          sourceChannel: z.enum(['web', 'app']).default('web'),
        })
        .safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid order placement payload');
      }
      const idempotencyKey = req.header('idempotency-key')?.trim();
      if (!idempotencyKey || idempotencyKey.length < 8 || idempotencyKey.length > 128) {
        throw new HttpError(400, 'IDEMPOTENCY_KEY_REQUIRED', 'A valid Idempotency-Key is required');
      }
      const actor = (req as AuthenticatedRequest).user!;
      const result = await placeOrder({
        userId: actor.id,
        actorName: actor.name,
        request: parsed.data,
        idempotencyKey,
        requestId: getRequestId(res),
      });
      res.status(result.idempotentReplay ? 200 : 201).json({
        order: result.order,
        idempotentReplay: result.idempotentReplay,
      });
    } catch (error) {
      next(error);
    }
  });
}
