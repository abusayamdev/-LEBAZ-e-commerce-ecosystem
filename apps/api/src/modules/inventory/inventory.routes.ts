import type { Express } from 'express';
import { z } from 'zod';

import type { Auth } from '../../lib/auth';
import { HttpError } from '../../lib/http-error';
import { makeRequirePermission } from '../../middleware/require-permission';
import { getRequestId } from '../../middleware/request-id';
import { type AuthenticatedRequest } from '../identity/identity.service';
import { InventoryModel, availableOf } from './inventory.model';
import { adjustStock, listLowStock, stockIn } from './inventory.service';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);
const stockInSchema = z.object({
  variantId: objectId,
  qty: z.number().int().positive(),
});
const adjustSchema = z.object({
  variantId: objectId,
  qtyDelta: z.number().int().refine((value) => value !== 0),
  reason: z.string().trim().min(1).max(500),
});

export function registerInventoryRoutes(app: Express, auth: Auth): void {
  const canRead = makeRequirePermission(auth, 'inventory:read');
  const canManage = makeRequirePermission(auth, 'inventory:manage');

  app.get('/admin/inventory', canRead, async (_req, res, next) => {
    try {
      const docs = await InventoryModel.find({}).sort({ updatedAt: -1 }).lean();
      res.json({
        items: docs.map((doc) => ({
          ...doc,
          id: String(doc._id),
          variantId: String(doc.variantId),
          availableQty: availableOf(doc),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  app.get('/admin/inventory/low-stock', canRead, async (_req, res, next) => {
    try {
      const items = await listLowStock();
      res.json({
        items: items.map((item) => ({
          ...item,
          id: String((item as unknown as { _id: unknown })._id),
          variantId: String(item.variantId),
          availableQty: availableOf(item),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/admin/inventory/stock-in', canManage, async (req, res, next) => {
    try {
      const parsed = stockInSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid stock-in payload');
      }
      const user = (req as AuthenticatedRequest).user;
      const inventory = await stockIn({
        ...parsed.data,
        actorUserId: user?.id,
        requestId: getRequestId(res),
      });
      res.status(201).json({
        inventory: {
          ...inventory,
          id: String((inventory as unknown as { _id: unknown })._id),
          variantId: String(inventory.variantId),
          availableQty: availableOf(inventory),
        },
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/admin/inventory/adjustments', canManage, async (req, res, next) => {
    try {
      const parsed = adjustSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid stock adjustment payload');
      }
      const user = (req as AuthenticatedRequest).user;
      const inventory = await adjustStock({
        ...parsed.data,
        actorUserId: user?.id,
        requestId: getRequestId(res),
      });
      res.json({
        inventory: {
          ...inventory,
          id: String((inventory as unknown as { _id: unknown })._id),
          variantId: String(inventory.variantId),
          availableQty: availableOf(inventory),
        },
      });
    } catch (err) {
      next(err);
    }
  });
}
