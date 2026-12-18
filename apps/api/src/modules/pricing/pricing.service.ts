import { Types, type ClientSession } from 'mongoose';

import { HttpError } from '../../lib/http-error';
import { withTransaction } from '../../lib/transaction';
import { writeAudit } from '../audit/audit.service';
import { CouponModel, type Coupon, type CouponType } from './coupon.model';

export interface CouponInput {
  code: string;
  type: CouponType;
  value: number;
  minOrderPoisha?: number;
  maxDiscountPoisha?: number;
  startsAt: Date;
  endsAt: Date;
  totalLimit?: number;
  perCustomerLimit?: number;
  isActive?: boolean;
}

export interface QuoteLine {
  unitPricePoisha: number;
  qty: number;
}

export interface Quote {
  subtotalPoisha: number;
  discountPoisha: number;
  shippingDiscountPoisha: number;
  deliveryChargePoisha: number;
  totalPoisha: number;
}

function assertMoneyInteger(value: number, field: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new HttpError(422, 'VALIDATION_ERROR', `${field} must be a non-negative safe integer`);
  }
}

/** AD-17: single subtotal-level half-up rounding; integers only. */
function roundHalfUpBigIntRatio(numerator: bigint, denominator: bigint): bigint {
  if (numerator < 0n || denominator <= 0n) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Invalid integer ratio');
  }
  return (numerator * 2n + denominator) / (2n * denominator);
}

export function roundHalfUpRatio(numerator: number, denominator: number): number {
  if (
    !Number.isSafeInteger(numerator) ||
    numerator < 0 ||
    !Number.isSafeInteger(denominator) ||
    denominator <= 0
  ) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Invalid integer ratio');
  }
  const rounded = roundHalfUpBigIntRatio(BigInt(numerator), BigInt(denominator));
  const result = Number(rounded);
  if (!Number.isSafeInteger(result)) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Rounded amount exceeds safe integer range');
  }
  return result;
}

export function calculateQuote(input: {
  lines: QuoteLine[];
  deliveryChargePoisha: number;
  coupon?: Pick<Coupon, 'type' | 'value' | 'minOrderPoisha' | 'maxDiscountPoisha'>;
}): Quote {
  assertMoneyInteger(input.deliveryChargePoisha, 'deliveryChargePoisha');
  if (!input.lines.length) throw new HttpError(422, 'EMPTY_CART', 'At least one item is required');

  let subtotalPoisha = 0;
  for (const line of input.lines) {
    if (!Number.isSafeInteger(line.unitPricePoisha) || line.unitPricePoisha < 0) {
      throw new HttpError(
        422,
        'VALIDATION_ERROR',
        'unitPricePoisha must be a non-negative safe integer',
      );
    }
    if (!Number.isSafeInteger(line.qty) || line.qty < 1) {
      throw new HttpError(422, 'VALIDATION_ERROR', 'qty must be a positive integer');
    }
    subtotalPoisha += line.unitPricePoisha * line.qty;
    assertMoneyInteger(subtotalPoisha, 'subtotalPoisha');
  }

  let discountPoisha = 0;
  let shippingDiscountPoisha = 0;
  const coupon = input.coupon;
  if (coupon) {
    if (subtotalPoisha < coupon.minOrderPoisha) {
      throw new HttpError(
        422,
        'COUPON_MINIMUM_NOT_MET',
        'Order subtotal does not meet coupon minimum',
      );
    }
    if (coupon.type === 'percent') {
      // AD-17 (DECISIONS §1): once on subtotal, half-up nearest poisha, then cap.
      const rounded = roundHalfUpBigIntRatio(
        BigInt(subtotalPoisha) * BigInt(coupon.value),
        10000n,
      );
      discountPoisha = Number(rounded);
      if (!Number.isSafeInteger(discountPoisha)) {
        throw new HttpError(422, 'VALIDATION_ERROR', 'Discount exceeds safe integer range');
      }
    } else if (coupon.type === 'flat') {
      discountPoisha = coupon.value;
    } else {
      shippingDiscountPoisha = input.deliveryChargePoisha;
    }
    if (coupon.maxDiscountPoisha !== undefined && coupon.maxDiscountPoisha !== null) {
      discountPoisha = Math.min(discountPoisha, coupon.maxDiscountPoisha);
    }
    discountPoisha = Math.min(discountPoisha, subtotalPoisha);
  }

  const totalPoisha =
    subtotalPoisha - discountPoisha - shippingDiscountPoisha + input.deliveryChargePoisha;
  assertMoneyInteger(totalPoisha, 'totalPoisha');
  return {
    subtotalPoisha,
    discountPoisha,
    shippingDiscountPoisha,
    deliveryChargePoisha: input.deliveryChargePoisha,
    totalPoisha,
  };
}

function auditSnapshot(coupon: object) {
  const allowed = new Set([
    'code',
    'type',
    'value',
    'minOrderPoisha',
    'maxDiscountPoisha',
    'startsAt',
    'endsAt',
    'totalLimit',
    'perCustomerLimit',
    'redeemedCount',
    'isActive',
  ]);
  return Object.fromEntries(
    Object.entries(coupon)
      .filter(([key, value]) => allowed.has(key) && value !== undefined)
      .map(([key, value]) => [key, value instanceof Date ? value.toISOString() : value]),
  ) as Record<string, number | string | boolean | null>;
}

function presentCoupon(coupon: object): Record<string, unknown> {
  const { _id, __v, ...fields } = coupon as {
    _id: unknown;
    __v?: unknown;
    [key: string]: unknown;
  };
  void __v;
  return { id: String(_id), ...fields };
}

export async function createCoupon(
  input: CouponInput,
  actorUserId: string,
  requestId: string,
): Promise<Record<string, unknown>> {
  return withTransaction(async (session) => {
    const [coupon] = await CouponModel.create(
      [{ ...input, code: input.code.toUpperCase(), isActive: input.isActive ?? true }],
      { session },
    );
    await writeAudit(
      {
        actorUserId,
        actorType: 'user',
        action: 'coupon.create',
        entityType: 'coupons',
        entityId: String(coupon._id),
        after: auditSnapshot(coupon.toObject()),
        requestId,
      },
      session,
    );
    return presentCoupon(coupon.toObject());
  });
}

export async function updateCoupon(
  id: string,
  input: Partial<CouponInput>,
  actorUserId: string,
  requestId: string,
): Promise<Record<string, unknown>> {
  return withTransaction(async (session) => {
    const coupon = await CouponModel.findById(id, null, { session });
    if (!coupon) throw new HttpError(404, 'NOT_FOUND', 'Coupon not found');
    const before = auditSnapshot(coupon.toObject() as Coupon);
    Object.assign(coupon, input);
    if (input.code) coupon.code = input.code.toUpperCase();
    await coupon.save({ session });
    await writeAudit(
      {
        actorUserId,
        actorType: 'user',
        action: 'coupon.update',
        entityType: 'coupons',
        entityId: String(coupon._id),
        before,
        after: auditSnapshot(coupon.toObject() as Coupon),
        requestId,
      },
      session,
    );
    return presentCoupon(coupon.toObject());
  });
}

export async function listCoupons(page = 1, pageSize = 50) {
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(100, Math.max(1, pageSize));
  const [docs, totalItems] = await Promise.all([
    CouponModel.find({})
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safePageSize)
      .limit(safePageSize)
      .lean(),
    CouponModel.countDocuments({}),
  ]);
  return {
    items: docs.map(({ _id, __v, ...coupon }) => {
      void __v;
      return { id: String(_id), ...coupon };
    }),
    totalItems,
    page: safePage,
    pageSize: safePageSize,
  };
}

export async function findApplicableCoupon(code: string, subtotalPoisha: number, now = new Date()) {
  const coupon = await CouponModel.findOne({
    code: code.trim().toUpperCase(),
    isActive: true,
    startsAt: { $lte: now },
    endsAt: { $gt: now },
  }).lean();
  if (!coupon) throw new HttpError(422, 'COUPON_INVALID', 'Coupon is invalid or unavailable');
  if (coupon.totalLimit !== undefined && coupon.redeemedCount >= coupon.totalLimit) {
    throw new HttpError(422, 'COUPON_LIMIT_REACHED', 'Coupon is no longer available');
  }
  if (subtotalPoisha < coupon.minOrderPoisha) {
    throw new HttpError(
      422,
      'COUPON_MINIMUM_NOT_MET',
      'Order subtotal does not meet coupon minimum',
    );
  }
  return coupon;
}

/**
 * Placement-ready helper. Call within the same order transaction. If the
 * coupon has a per-customer limit, the caller must check existing redemptions
 * in that same transaction before this conditional counter increment.
 */
export async function incrementCouponRedemption(
  couponId: string,
  session: ClientSession,
  input: {
    now?: Date;
    checkCustomerLimit?: (session: ClientSession, limit: number) => Promise<boolean>;
  } = {},
): Promise<void> {
  const now = input.now ?? new Date();
  const coupon = await CouponModel.findById(couponId, null, { session }).lean();
  if (!coupon || !coupon.isActive || coupon.startsAt > now || coupon.endsAt <= now) {
    throw new HttpError(409, 'COUPON_UNAVAILABLE', 'Coupon is not currently redeemable');
  }
  if (
    coupon.perCustomerLimit !== undefined &&
    (!input.checkCustomerLimit ||
      !(await input.checkCustomerLimit(session, coupon.perCustomerLimit)))
  ) {
    throw new HttpError(409, 'COUPON_CUSTOMER_LIMIT', 'Customer coupon limit reached');
  }
  const filter: Record<string, unknown> = {
    _id: new Types.ObjectId(couponId),
    isActive: true,
    startsAt: { $lte: now },
    endsAt: { $gt: now },
  };
  if (coupon.totalLimit !== undefined) filter.redeemedCount = { $lt: coupon.totalLimit };
  const result = await CouponModel.updateOne(filter, { $inc: { redeemedCount: 1 } }, { session });
  if (!result.modifiedCount) {
    throw new HttpError(409, 'COUPON_LIMIT_REACHED', 'Coupon redemption limit reached');
  }
}

/**
 * Cancellation/expiry caller must atomically transition the order's
 * couponRedemptionCounted true→false via claimRelease in this same session.
 * Rejection is intentionally not an allowed release reason (AD-18 scope).
 */
export async function releaseCouponRedemption(
  couponId: string,
  session: ClientSession,
  reason: 'cancelled' | 'expired',
  claimRelease: (session: ClientSession) => Promise<boolean>,
): Promise<boolean> {
  if (reason !== 'cancelled' && reason !== 'expired') {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Unsupported coupon redemption release reason');
  }
  if (!(await claimRelease(session))) return false;
  const result = await CouponModel.updateOne(
    { _id: new Types.ObjectId(couponId), redeemedCount: { $gt: 0 } },
    { $inc: { redeemedCount: -1 } },
    { session },
  );
  if (!result.modifiedCount) {
    throw new HttpError(
      409,
      'COUPON_COUNTER_INCONSISTENT',
      'Coupon redemption counter cannot be released',
    );
  }
  return true;
}
