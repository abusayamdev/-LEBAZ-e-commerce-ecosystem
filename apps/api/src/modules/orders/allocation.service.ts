import { Types } from 'mongoose';

import { HttpError } from '../../lib/http-error';
import { withTransaction, sortedUniqueIds } from '../../lib/transaction';
import { writeAudit } from '../audit/audit.service';
import { InventoryModel } from '../inventory/inventory.model';
import { MovementModel } from '../inventory/movement.model';
import { releaseCouponRedemption } from '../pricing/pricing.service';
import { OrderModel } from './order.model';

type AllocationTarget = 'committed' | 'released' | 'expired';
type TransitionReason = 'payment_succeeded' | 'payment_failed' | 'reservation_expired';

interface AllocationLine {
  lineId: Types.ObjectId;
  variantId: Types.ObjectId;
  qty: number;
}

interface TransitionOptions {
  orderId: string;
  target: AllocationTarget;
  reason: TransitionReason;
  requestId: string;
  now: Date;
  requireExpired?: boolean;
}

/**
 * Allocation writes are CAS-guarded at order level and transactional with each
 * inventory counter, movement, audit entry and (on expiry) coupon release.
 * COD and committed-order cancellation are intentionally excluded until their
 * transition policies are approved.
 */
async function transitionPrepaidAllocation(options: TransitionOptions): Promise<boolean> {
  return withTransaction(async (session) => {
    const order = await OrderModel.findOne(
      {
        _id: new Types.ObjectId(options.orderId),
        allocationStatus: 'reserved',
        paymentMethod: 'prepaid',
        ...(options.requireExpired
          ? {
              paymentStatus: 'unpaid',
              reservationExpiresAt: { $lte: options.now },
            }
          : options.target === 'committed'
            ? { reservationExpiresAt: { $gt: options.now } }
            : {}),
      },
      null,
      { session },
    ).lean();
    if (!order) return false;

    const itemStatus = options.target;
    const transitioned = await OrderModel.updateOne(
      {
        _id: order._id,
        allocationStatus: 'reserved',
        paymentMethod: 'prepaid',
        ...(options.requireExpired
          ? {
              paymentStatus: 'unpaid',
              reservationExpiresAt: { $lte: options.now },
            }
          : options.target === 'committed'
            ? { reservationExpiresAt: { $gt: options.now } }
            : {}),
      },
      {
        $set: {
          allocationStatus: options.target,
          'items.$[].allocationStatus': itemStatus,
        },
        $unset: { reservationExpiresAt: 1 },
      },
      { session },
    );
    if (!transitioned.modifiedCount) return false;

    const items = order.items as unknown as AllocationLine[];
    const sortedVariantIds = sortedUniqueIds(items.map((item) => String(item.variantId)));
    const movementType =
      options.target === 'committed'
        ? 'commit'
        : options.target === 'expired'
          ? 'expire'
          : 'release';

    for (const variantId of sortedVariantIds) {
      const variantLines = items.filter((item) => String(item.variantId) === variantId);
      const qty = variantLines.reduce((sum, item) => sum + item.qty, 0);
      const inventory = await InventoryModel.findOneAndUpdate(
        {
          variantId: new Types.ObjectId(variantId),
          reservedQty: { $gte: qty },
          ...(options.target === 'committed' ? { stockOnHand: { $gte: qty } } : {}),
        },
        {
          $inc: {
            reservedQty: -qty,
            ...(options.target === 'committed' ? { stockOnHand: -qty } : {}),
            inventoryVersion: 1,
          },
        },
        { returnDocument: 'after', session, runValidators: true },
      );
      if (!inventory) {
        throw new HttpError(
          409,
          'ALLOCATION_INVENTORY_INVARIANT',
          'Allocation could not be applied because inventory counters are inconsistent',
        );
      }

      const oldReservedQty = inventory.reservedQty + qty;
      const oldStockOnHand =
        inventory.stockOnHand + (options.target === 'committed' ? qty : 0);
      for (const line of variantLines) {
        await MovementModel.create(
          [
            {
              variantId: line.variantId,
              inventoryId: inventory._id,
              type: movementType,
              qty: line.qty,
              qtyDelta: options.target === 'committed' ? -line.qty : 0,
              reservedDelta: -line.qty,
              orderId: order._id,
              orderLineId: line.lineId,
              movementKey: `${order._id}:${line.lineId}:${movementType}`,
              reason: options.reason,
            },
          ],
          { session },
        );
      }
      await writeAudit(
        {
          actorType: options.reason === 'reservation_expired' ? 'job' : 'system',
          action: `inventory.${movementType}`,
          entityType: 'inventories',
          entityId: String(inventory._id),
          before: {
            stockOnHand: oldStockOnHand,
            reservedQty: oldReservedQty,
            availableQty: oldStockOnHand - oldReservedQty,
            inventoryVersion: inventory.inventoryVersion - 1,
          },
          after: {
            stockOnHand: inventory.stockOnHand,
            reservedQty: inventory.reservedQty,
            availableQty: inventory.stockOnHand - inventory.reservedQty,
            inventoryVersion: inventory.inventoryVersion,
          },
          reason: options.reason,
          requestId: options.requestId,
        },
        session,
      );
    }

    if (options.target === 'expired' && order.couponId && order.couponRedemptionCounted) {
      await releaseCouponRedemption(
        String(order.couponId),
        session,
        'expired',
        async (txn) => {
          const release = await OrderModel.updateOne(
            { _id: order._id, couponRedemptionCounted: true },
            { $set: { couponRedemptionCounted: false } },
            { session: txn },
          );
          return release.modifiedCount === 1;
        },
      );
    }

    await writeAudit(
      {
        actorType: options.reason === 'reservation_expired' ? 'job' : 'system',
        action: `order.allocation_${options.target}`,
        entityType: 'orders',
        entityId: String(order._id),
        before: { allocationStatus: 'reserved' },
        after: { allocationStatus: options.target },
        reason: options.reason,
        requestId: options.requestId,
      },
      session,
    );
    return true;
  });
}

/** Verified prepaid success only; caller must verify payment before invoking. */
export function commitPrepaidAllocation(
  orderId: string,
  requestId: string,
  now = new Date(),
): Promise<boolean> {
  return transitionPrepaidAllocation({
    orderId,
    target: 'committed',
    reason: 'payment_succeeded',
    requestId,
    now,
  });
}

/** Failed prepaid payment; COD and already-terminal allocations are no-ops. */
export function releaseFailedPrepaidAllocation(
  orderId: string,
  requestId: string,
  now = new Date(),
): Promise<boolean> {
  return transitionPrepaidAllocation({
    orderId,
    target: 'released',
    reason: 'payment_failed',
    requestId,
    now,
  });
}

/** Expire only elapsed, unpaid prepaid reservations. COD/paid orders are excluded. */
export function expirePrepaidAllocation(
  orderId: string,
  requestId: string,
  now = new Date(),
): Promise<boolean> {
  return transitionPrepaidAllocation({
    orderId,
    target: 'expired',
    reason: 'reservation_expired',
    requestId,
    now,
    requireExpired: true,
  });
}

/**
 * Multi-worker-safe, bounded sweep. The job itself has no polling schedule here;
 * a future scheduler can invoke this at an owner/operator-configured interval.
 */
export async function expireDuePrepaidReservations(input: {
  now?: Date;
  limit?: number;
  requestId?: string;
} = {}): Promise<{ scanned: number; expired: number }> {
  const now = input.now ?? new Date();
  const limit = Math.min(500, Math.max(1, input.limit ?? 100));
  const requestId = input.requestId ?? 'allocation-expiry-job';
  const due = await OrderModel.find({
    allocationStatus: 'reserved',
    paymentMethod: 'prepaid',
    paymentStatus: 'unpaid',
    reservationExpiresAt: { $lte: now },
  })
    .sort({ reservationExpiresAt: 1, _id: 1 })
    .limit(limit)
    .select('_id')
    .lean();

  let expired = 0;
  for (const order of due) {
    if (await expirePrepaidAllocation(String(order._id), requestId, now)) expired += 1;
  }
  return { scanned: due.length, expired };
}
