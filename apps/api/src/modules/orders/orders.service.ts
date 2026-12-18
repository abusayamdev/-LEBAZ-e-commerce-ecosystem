import { createHash, randomUUID } from 'node:crypto';
import { Types, type ClientSession } from 'mongoose';

import { HttpError } from '../../lib/http-error';
import { sortedUniqueIds, withTransaction } from '../../lib/transaction';
import { writeAudit } from '../audit/audit.service';
import { CartModel } from '../cart/cart.model';
import { ProductModel } from '../catalog/product.model';
import { VariantModel } from '../catalog/variant.model';
import { AddressModel } from '../identity/address.model';
import { InventoryModel } from '../inventory/inventory.model';
import { MovementModel } from '../inventory/movement.model';
import { CouponModel } from '../pricing/coupon.model';
import { calculateQuote, incrementCouponRedemption } from '../pricing/pricing.service';
import { CheckoutConfigModel } from './checkout-config.model';
import { DeliveryRateModel } from './delivery-rate.model';
import { OrderModel } from './order.model';

export interface PlaceOrderInput {
  addressId: string;
  paymentMethod: 'cod' | 'prepaid';
  couponCode?: string;
  sourceChannel: 'web' | 'app';
}

function payloadHash(input: PlaceOrderInput): string {
  return createHash('sha256').update(JSON.stringify(input)).digest('hex');
}

function asOrder(value: unknown) {
  return value as Record<string, unknown>;
}

async function existingIdempotentOrder(userId: string, key: string, hash: string) {
  const existing = await OrderModel.findOne({
    userId: new Types.ObjectId(userId),
    idempotencyKey: key,
  }).lean();
  if (!existing) return undefined;
  if (existing.requestHash !== hash) {
    throw new HttpError(
      409,
      'IDEMPOTENCY_CONFLICT',
      'Idempotency key was used with another request',
    );
  }
  return asOrder(existing);
}

async function placeWithinTransaction(
  session: ClientSession,
  userId: string,
  actorName: string,
  input: PlaceOrderInput,
  idempotencyKey: string,
  hash: string,
  requestId: string,
) {
  const userObjectId = new Types.ObjectId(userId);
  const duplicate = await OrderModel.findOne({ userId: userObjectId, idempotencyKey }, null, {
    session,
  }).lean();
  if (duplicate) {
    if (duplicate.requestHash !== hash) {
      throw new HttpError(
        409,
        'IDEMPOTENCY_CONFLICT',
        'Idempotency key was used with another request',
      );
    }
    return asOrder(duplicate);
  }

  const config = await CheckoutConfigModel.findOne({ key: 'checkout' }, null, { session }).lean();
  const address = await AddressModel.findOne({
    _id: new Types.ObjectId(input.addressId),
    userId: userObjectId,
    deletedAt: { $exists: false },
  }).lean();
  const cart = await CartModel.findOne({ userId: userObjectId }, null, { session }).lean();
  const timerMs =
    input.paymentMethod === 'cod' ? config?.codConfirmationMs : config?.prepaidReservationMs;
  if (!Number.isSafeInteger(timerMs) || !timerMs || timerMs < 1) {
    throw new HttpError(503, 'CHECKOUT_CONFIGURATION_MISSING', 'Checkout timer is not configured');
  }
  if (!address) throw new HttpError(404, 'ADDRESS_NOT_FOUND', 'Saved address not found');
  if (!cart?.items.length) throw new HttpError(422, 'EMPTY_CART', 'Cart has no items');

  const rate = await DeliveryRateModel.findOne(
    { upazilaId: address.upazilaId, isActive: true },
    null,
    { session },
  ).lean();
  if (!rate) {
    throw new HttpError(
      503,
      'DELIVERY_CONFIGURATION_MISSING',
      'Delivery is not configured for address',
    );
  }

  const cartItems = cart.items as { variantId: Types.ObjectId; qty: number }[];
  const variantIds = cartItems.map((item) => item.variantId);
  const variants = await VariantModel.find({ _id: { $in: variantIds } }, null, { session }).lean();
  const variantMap = new Map(variants.map((variant) => [String(variant._id), variant]));
  const products = await ProductModel.find(
    { _id: { $in: variants.map((variant) => variant.productId) }, status: 'published' },
    null,
    { session },
  ).lean();
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  const lines = cartItems.map((cartItem) => {
    if (!Number.isSafeInteger(cartItem.qty) || cartItem.qty < 1) {
      throw new HttpError(409, 'CART_INVALID', 'Cart contains an invalid quantity');
    }
    const variant = variantMap.get(String(cartItem.variantId));
    const product = variant ? productMap.get(String(variant.productId)) : undefined;
    if (!variant || variant.status !== 'active' || !product) {
      throw new HttpError(409, 'ITEM_UNAVAILABLE', 'A cart item is no longer available');
    }
    return { cartItem, variant, product, lineId: new Types.ObjectId() };
  });
  const now = new Date();
  const coupon = input.couponCode
    ? await CouponModel.findOne({
        code: input.couponCode.trim().toUpperCase(),
        isActive: true,
        startsAt: { $lte: now },
        endsAt: { $gt: now },
      })
        .session(session)
        .lean()
    : undefined;
  if (input.couponCode && !coupon) {
    throw new HttpError(422, 'COUPON_INVALID', 'Coupon is invalid or unavailable');
  }
  const quote = calculateQuote({
    lines: lines.map(({ cartItem, variant }) => ({
      unitPricePoisha: variant.pricePoisha,
      qty: cartItem.qty,
    })),
    deliveryChargePoisha: rate.deliveryChargePoisha,
    ...(coupon ? { coupon } : {}),
  });
  const reservationExpiresAt = new Date(now.getTime() + timerMs);
  if (!Number.isFinite(reservationExpiresAt.getTime())) {
    throw new HttpError(503, 'CHECKOUT_CONFIGURATION_INVALID', 'Checkout timer is invalid');
  }
  const orderId = new Types.ObjectId();
  const orderNumber = `LB-${randomUUID().replaceAll('-', '').toUpperCase()}`;

  if (coupon) {
    await incrementCouponRedemption(String(coupon._id), session, {
      now,
      checkCustomerLimit: async (txn, limit) =>
        (await OrderModel.countDocuments({
          userId: userObjectId,
          couponId: coupon._id,
          couponRedemptionCounted: true,
        }).session(txn)) < limit,
    });
  }

  for (const variantId of sortedUniqueIds(variantIds.map(String))) {
    const line = lines.find(({ variant }) => String(variant._id) === variantId)!;
    const inventory = await InventoryModel.findOneAndUpdate(
      {
        variantId: new Types.ObjectId(variantId),
        $expr: { $gte: [{ $subtract: ['$stockOnHand', '$reservedQty'] }, line.cartItem.qty] },
      },
      { $inc: { reservedQty: line.cartItem.qty, inventoryVersion: 1 } },
      { returnDocument: 'after', session, runValidators: true },
    );
    if (!inventory) throw new HttpError(409, 'INSUFFICIENT_STOCK', 'Item is out of stock');
    const oldReservedQty = inventory.reservedQty - line.cartItem.qty;
    await MovementModel.create(
      [
        {
          variantId: line.variant._id,
          inventoryId: inventory._id,
          type: 'reserve',
          qty: line.cartItem.qty,
          qtyDelta: 0,
          reservedDelta: line.cartItem.qty,
          orderId,
          orderLineId: line.lineId,
          actorUserId: userObjectId,
          movementKey: `${orderId}:${line.lineId}:reserve`,
        },
      ],
      { session },
    );
    await writeAudit(
      {
        actorUserId: userId,
        actorType: 'user',
        action: 'inventory.reserve',
        entityType: 'inventory',
        entityId: String(inventory._id),
        before: {
          stockOnHand: inventory.stockOnHand,
          reservedQty: oldReservedQty,
          availableQty: inventory.stockOnHand - oldReservedQty,
          inventoryVersion: inventory.inventoryVersion - 1,
        },
        after: {
          stockOnHand: inventory.stockOnHand,
          reservedQty: inventory.reservedQty,
          availableQty: inventory.stockOnHand - inventory.reservedQty,
          inventoryVersion: inventory.inventoryVersion,
        },
        requestId,
      },
      session,
    );
  }

  const itemSnapshots = lines.map(({ cartItem, variant, product, lineId }) => ({
    lineId,
    productId: product._id,
    variantId: variant._id,
    sku: variant.sku,
    productNameBn: product.nameBn,
    ...(product.nameEn ? { productNameEn: product.nameEn } : {}),
    variantLabelBn: `${variant.size} · ${variant.colourBn}`,
    ...(variant.colourEn ? { variantLabelEn: `${variant.size} · ${variant.colourEn}` } : {}),
    unitPricePoisha: variant.pricePoisha,
    qty: cartItem.qty,
    lineTotalPoisha: variant.pricePoisha * cartItem.qty,
    allocationStatus: 'reserved',
  }));
  const [created] = await OrderModel.create(
    [
      {
        _id: orderId,
        orderNumber,
        userId: userObjectId,
        idempotencyKey,
        requestHash: hash,
        customerSnapshot: { name: actorName, phoneE164: address.phone },
        shippingAddressSnapshot: {
          recipientName: address.recipientName,
          phone: address.phone,
          ...address.areaSnapshot,
          addressDetail: address.addressDetail,
          zoneCode: rate.zoneCode,
        },
        items: itemSnapshots,
        allocationStatus: 'reserved',
        ...quote,
        ...(coupon
          ? {
              couponId: coupon._id,
              couponSnapshot: { code: coupon.code, type: coupon.type, value: coupon.value },
            }
          : {}),
        couponRedemptionCounted: Boolean(coupon),
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === 'cod' ? 'cod_due' : 'unpaid',
        fulfilmentStatus: 'pending_confirmation',
        reservationExpiresAt,
        sourceChannel: input.sourceChannel,
        placedAt: now,
      },
    ],
    { session },
  );
  await writeAudit(
    {
      actorUserId: userId,
      actorType: 'user',
      action: 'order.place',
      entityType: 'orders',
      entityId: String(created._id),
      requestId,
    },
    session,
  );
  return asOrder(created.toObject());
}

export async function placeOrder(input: {
  userId: string;
  actorName: string;
  request: PlaceOrderInput;
  idempotencyKey: string;
  requestId: string;
}) {
  const hash = payloadHash(input.request);
  const existing = await existingIdempotentOrder(input.userId, input.idempotencyKey, hash);
  if (existing) return { order: existing, idempotentReplay: true };
  try {
    const order = await withTransaction((session) =>
      placeWithinTransaction(
        session,
        input.userId,
        input.actorName,
        input.request,
        input.idempotencyKey,
        hash,
        input.requestId,
      ),
    );
    return { order, idempotentReplay: false };
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      const replay = await existingIdempotentOrder(input.userId, input.idempotencyKey, hash);
      if (replay) return { order: replay, idempotentReplay: true };
      throw new HttpError(409, 'DUPLICATE_ORDER', 'Order already exists');
    }
    throw error;
  }
}
