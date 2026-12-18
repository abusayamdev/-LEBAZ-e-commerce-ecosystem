import type { Express } from 'express';
import { Types } from 'mongoose';
import { z } from 'zod';

import type { Auth } from '../../lib/auth';
import { HttpError } from '../../lib/http-error';
import { withTransaction } from '../../lib/transaction';
import { makeRequirePermission } from '../../middleware/require-permission';
import { getRequestId } from '../../middleware/request-id';
import { type AuthenticatedRequest } from '../identity/identity.service';
import { writeAudit } from '../audit/audit.service';
import { CheckoutConfigModel } from './checkout-config.model';
import { DeliveryRateModel } from './delivery-rate.model';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);
const positiveMs = z.number().int().positive().safe();
const nonNegativeMoney = z.number().int().nonnegative().safe();

function snapshot(input: Record<string, unknown> | null | undefined) {
  if (!input) return undefined;
  return Object.fromEntries(
    Object.entries(input)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [
        key,
        value instanceof Types.ObjectId
          ? value.toString()
          : value instanceof Date
            ? value.toISOString()
            : value,
      ]),
  ) as Record<string, number | string | boolean | null>;
}

export function registerOrderAdminRoutes(app: Express, auth: Auth): void {
  const manageSettings = makeRequirePermission(auth, 'settings:manage');
  const manageShipping = makeRequirePermission(auth, 'shipping:manage');

  app.get('/admin/checkout-config', manageSettings, async (_req, res, next) => {
    try {
      const config = await CheckoutConfigModel.findOne({ key: 'checkout' }).lean();
      res.json({ config: config ? { ...config, _id: String(config._id) } : null });
    } catch (error) {
      next(error);
    }
  });

  app.put('/admin/checkout-config', manageSettings, async (req, res, next) => {
    try {
      const body = z
        .strictObject({
          prepaidReservationMs: positiveMs.optional(),
          codConfirmationMs: positiveMs.optional(),
          allocationExpiryPollMs: positiveMs.optional(),
        })
        .refine(
          (value) =>
            value.prepaidReservationMs !== undefined ||
            value.codConfirmationMs !== undefined ||
            value.allocationExpiryPollMs !== undefined,
          'at least one checkout setting is required',
        )
        .safeParse(req.body);
      if (!body.success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid checkout configuration');
      }
      const actor = (req as AuthenticatedRequest).user!;
      const config = await withTransaction(async (session) => {
        const beforeDoc = await CheckoutConfigModel.findOne({ key: 'checkout' }, null, {
          session,
        });
        const before = snapshot(beforeDoc?.toObject() as Record<string, unknown> | undefined);
        const updated = beforeDoc
          ? Object.assign(beforeDoc, body.data)
          : new CheckoutConfigModel({ key: 'checkout', ...body.data });
        await updated.save({ session });
        await writeAudit(
          {
            actorUserId: actor.id,
            actorType: 'user',
            action: 'checkout_config.update',
            entityType: 'checkout_config',
            entityId: String(updated._id),
            before,
            after: snapshot(updated.toObject() as Record<string, unknown>),
            requestId: getRequestId(res),
          },
          session,
        );
        return updated.toObject();
      });
      res.json({ config });
    } catch (error) {
      next(error);
    }
  });

  app.get('/admin/delivery-rates', manageShipping, async (_req, res, next) => {
    try {
      const rates = await DeliveryRateModel.find({}).sort({ zoneCode: 1 }).lean();
      res.json({ items: rates.map((rate) => ({ ...rate, id: String(rate._id) })) });
    } catch (error) {
      next(error);
    }
  });

  app.put('/admin/delivery-rates/:upazilaId', manageShipping, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.upazilaId).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid upazila id');
      }
      const body = z
        .strictObject({
          zoneCode: z.string().trim().min(1).max(32),
          deliveryChargePoisha: nonNegativeMoney,
          isActive: z.boolean().optional(),
        })
        .safeParse(req.body);
      if (!body.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid delivery rate');
      const actor = (req as AuthenticatedRequest).user!;
      const rate = await withTransaction(async (session) => {
        const upazilaId = new Types.ObjectId(req.params.upazilaId);
        const beforeDoc = await DeliveryRateModel.findOne({ upazilaId }, null, { session });
        const before = snapshot(beforeDoc?.toObject() as Record<string, unknown> | undefined);
        const updated = beforeDoc
          ? Object.assign(beforeDoc, body.data)
          : new DeliveryRateModel({
              upazilaId,
              ...body.data,
              isActive: body.data.isActive ?? true,
            });
        await updated.save({ session });
        await writeAudit(
          {
            actorUserId: actor.id,
            actorType: 'user',
            action: beforeDoc ? 'delivery_rate.update' : 'delivery_rate.create',
            entityType: 'delivery_rates',
            entityId: String(updated._id),
            before,
            after: snapshot(updated.toObject() as Record<string, unknown>),
            requestId: getRequestId(res),
          },
          session,
        );
        return updated.toObject();
      });
      res.json({ rate });
    } catch (error) {
      next(error);
    }
  });
}
