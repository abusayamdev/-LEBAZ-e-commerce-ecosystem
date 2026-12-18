import { Types, type ClientSession } from 'mongoose';

import { HttpError } from '../../lib/http-error';
import { withTransaction } from '../../lib/transaction';
import { writeAudit } from '../audit/audit.service';
import { InventoryModel, availableOf, type Inventory } from './inventory.model';
import { MovementModel, type MovementType } from './movement.model';

interface MovementInput {
  variantId: string;
  inventoryId: string;
  type: MovementType;
  qty: number;
  qtyDelta?: number;
  reservedDelta?: number;
  orderId?: string;
  orderLineId?: string;
  returnId?: string;
  actorUserId?: string;
  reason?: string;
  movementKey?: string;
}

async function assertMovementKeyFree(movementKey: string | undefined, session: ClientSession) {
  if (!movementKey) return;
  const existing = await MovementModel.findOne({ movementKey }, null, { session }).lean();
  if (existing) {
    throw new HttpError(409, 'DUPLICATE_MOVEMENT', 'This stock movement has already been recorded');
  }
}

async function recordMovement(input: MovementInput, session: ClientSession) {
  const [movement] = await MovementModel.create(
    [
      {
        variantId: new Types.ObjectId(input.variantId),
        inventoryId: new Types.ObjectId(input.inventoryId),
        type: input.type,
        qty: input.qty,
        qtyDelta: input.qtyDelta ?? 0,
        reservedDelta: input.reservedDelta ?? 0,
        ...(input.orderId ? { orderId: new Types.ObjectId(input.orderId) } : {}),
        ...(input.orderLineId ? { orderLineId: new Types.ObjectId(input.orderLineId) } : {}),
        ...(input.returnId ? { returnId: new Types.ObjectId(input.returnId) } : {}),
        ...(input.actorUserId ? { actorUserId: new Types.ObjectId(input.actorUserId) } : {}),
        ...(input.reason ? { reason: input.reason } : {}),
        ...(input.movementKey ? { movementKey: input.movementKey } : {}),
      },
    ],
    { session },
  );
  return movement;
}

/** Record incoming stock (creates the inventory doc on first stock-in). */
export async function stockIn(input: {
  variantId: string;
  qty: number;
  actorUserId?: string;
  movementKey?: string;
  requestId: string;
}): Promise<Inventory> {
  if (!Number.isInteger(input.qty) || input.qty <= 0) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'qty must be a positive integer');
  }
  return withTransaction(async (session) => {
    await assertMovementKeyFree(input.movementKey, session);
    let inventory = await InventoryModel.findOne({ variantId: input.variantId }, null, { session });
    const before = inventory
      ? {
          stockOnHand: inventory.stockOnHand,
          reservedQty: inventory.reservedQty,
          availableQty: availableOf(inventory),
          inventoryVersion: inventory.inventoryVersion,
        }
      : { stockOnHand: 0, reservedQty: 0, availableQty: 0, inventoryVersion: 0 };
    if (!inventory) {
      [inventory] = await InventoryModel.create(
        [{ variantId: new Types.ObjectId(input.variantId), stockOnHand: input.qty, reservedQty: 0, inventoryVersion: 1 }],
        { session },
      );
    } else {
      inventory.stockOnHand += input.qty;
      inventory.inventoryVersion += 1;
      await inventory.save({ session });
    }
    await recordMovement(
      {
        variantId: input.variantId,
        inventoryId: String(inventory._id),
        type: 'stock_in',
        qty: input.qty,
        qtyDelta: input.qty,
        actorUserId: input.actorUserId,
        movementKey: input.movementKey,
      },
      session,
    );
    await writeAudit(
      {
        actorUserId: input.actorUserId,
        actorType: input.actorUserId ? 'user' : 'system',
        action: 'inventory.stock_in',
        entityType: 'inventories',
        entityId: String(inventory._id),
        before,
        after: {
          stockOnHand: inventory.stockOnHand,
          reservedQty: inventory.reservedQty,
          availableQty: availableOf(inventory),
          inventoryVersion: inventory.inventoryVersion,
        },
        requestId: input.requestId,
      },
      session,
    );
    return inventory.toObject() as Inventory;
  });
}

/**
 * Manual correction (DB-08 guard): resulting onHand must stay >= reservedQty
 * (and >= 0). Reason is mandatory. Ledger entry written in the same txn.
 */
export async function adjustStock(input: {
  variantId: string;
  qtyDelta: number;
  reason: string;
  actorUserId?: string;
  movementKey?: string;
  requestId: string;
}): Promise<Inventory> {
  if (!Number.isInteger(input.qtyDelta) || input.qtyDelta === 0) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'qtyDelta must be a non-zero integer');
  }
  if (!input.reason?.trim()) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'reason is required for adjustments');
  }
  return withTransaction(async (session) => {
    await assertMovementKeyFree(input.movementKey, session);
    const inventory = await InventoryModel.findOne({ variantId: input.variantId }, null, { session });
    if (!inventory) {
      throw new HttpError(404, 'NOT_FOUND', 'Inventory not found for variant');
    }
    const before = {
      stockOnHand: inventory.stockOnHand,
      reservedQty: inventory.reservedQty,
      availableQty: availableOf(inventory),
      inventoryVersion: inventory.inventoryVersion,
    };
    const nextOnHand = inventory.stockOnHand + input.qtyDelta;
    if (nextOnHand < 0 || nextOnHand < inventory.reservedQty) {
      throw new HttpError(
        422,
        'ADJUSTMENT_REJECTED',
        'Adjustment would make stockOnHand negative or below reserved quantity; release reservations first',
      );
    }
    inventory.stockOnHand = nextOnHand;
    inventory.inventoryVersion += 1;
    await inventory.save({ session });
    await recordMovement(
      {
        variantId: input.variantId,
        inventoryId: String(inventory._id),
        type: 'adjustment',
        qty: Math.abs(input.qtyDelta),
        qtyDelta: input.qtyDelta,
        reason: input.reason.trim(),
        actorUserId: input.actorUserId,
        movementKey: input.movementKey,
      },
      session,
    );
    await writeAudit(
      {
        actorUserId: input.actorUserId,
        actorType: input.actorUserId ? 'user' : 'system',
        action: 'inventory.adjusted',
        entityType: 'inventories',
        entityId: String(inventory._id),
        before,
        after: {
          stockOnHand: inventory.stockOnHand,
          reservedQty: inventory.reservedQty,
          availableQty: availableOf(inventory),
          inventoryVersion: inventory.inventoryVersion,
        },
        reason: input.reason.trim(),
        requestId: input.requestId,
      },
      session,
    );
    return inventory.toObject() as Inventory;
  });
}

/** Availability map for presenters (missing inventory => 0). */
export async function getAvailabilityMap(
  variantIds: string[],
): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  if (variantIds.length === 0) return map;
  const docs = await InventoryModel.find({ variantId: { $in: variantIds } }).lean();
  for (const doc of docs) {
    map.set(String(doc.variantId), availableOf(doc));
  }
  return map;
}

export async function listLowStock(limit = 100): Promise<Inventory[]> {
  // Without an owner-configured threshold, low-stock status is undefined.
  const docs = await InventoryModel.find({ lowStockThreshold: { $exists: true } }).lean();
  return docs
    .filter((d) => availableOf(d) <= d.lowStockThreshold)
    .sort((a, b) => availableOf(a) - availableOf(b))
    .slice(0, limit) as Inventory[];
}
