import type { Express } from 'express';
import { z } from 'zod';

import type { Auth } from '../../lib/auth';
import { HttpError } from '../../lib/http-error';
import { makeRequireAuth, makeRequirePermission } from '../../middleware/require-permission';
import { getRequestId } from '../../middleware/request-id';
import { type AuthenticatedRequest } from '../identity/identity.service';
import { AddressModel } from '../identity/address.model';
import { ProductModel } from '../catalog/product.model';
import { VariantModel } from '../catalog/variant.model';
import { DeliveryRateModel } from '../orders/delivery-rate.model';
import { COUPON_TYPES, CouponModel } from './coupon.model';
import {
  calculateQuote,
  createCoupon,
  findApplicableCoupon,
  listCoupons,
  updateCoupon,
} from './pricing.service';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);
const positiveInt = z.number().int().positive().refine(Number.isSafeInteger);
const safeInt = z.number().int().refine(Number.isSafeInteger);
const queryPositiveInt = z.coerce.number().int().positive().refine(Number.isSafeInteger);
const dateTime = z.iso.datetime({ offset: true }).transform((value) => new Date(value));
const couponShape = {
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9-]{2,31}$/),
  type: z.enum(COUPON_TYPES),
  value: safeInt.nonnegative(),
  minOrderPoisha: safeInt.nonnegative().optional(),
  maxDiscountPoisha: safeInt.nonnegative().optional(),
  startsAt: dateTime,
  endsAt: dateTime,
  totalLimit: positiveInt.optional(),
  perCustomerLimit: positiveInt.optional(),
  isActive: z.boolean().optional(),
};
const couponSchema = z
  .strictObject(couponShape)
  .refine((input) => input.endsAt > input.startsAt, {
    path: ['endsAt'],
    message: 'endsAt must be later than startsAt',
  })
  .refine(
    (input) =>
      (input.type === 'percent' && input.value >= 1 && input.value <= 10000) ||
      (input.type === 'flat' && input.value > 0) ||
      (input.type === 'free_shipping' && input.value === 0),
    { path: ['value'], message: 'value is invalid for coupon type' },
  );

const couponUpdateSchema = z
  .strictObject({
    code: couponShape.code.optional(),
    type: couponShape.type.optional(),
    value: couponShape.value.optional(),
    minOrderPoisha: couponShape.minOrderPoisha,
    maxDiscountPoisha: couponShape.maxDiscountPoisha,
    startsAt: couponShape.startsAt.optional(),
    endsAt: couponShape.endsAt.optional(),
    totalLimit: couponShape.totalLimit,
    perCustomerLimit: couponShape.perCustomerLimit,
    isActive: couponShape.isActive,
  })
  .refine((input) => Object.keys(input).length > 0, 'At least one field is required');

export function registerPricingRoutes(app: Express, auth: Auth): void {
  const manageCoupons = makeRequirePermission(auth, 'coupons:manage');
  const requireAuth = makeRequireAuth(auth);

  app.get('/admin/coupons', manageCoupons, async (req, res, next) => {
    try {
      const query = z
        .strictObject({
          page: queryPositiveInt.optional(),
          pageSize: queryPositiveInt.max(100).optional(),
        })
        .safeParse(req.query);
      if (!query.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid pagination query');
      res.json(await listCoupons(query.data.page, query.data.pageSize));
    } catch (err) {
      next(err);
    }
  });

  app.post('/admin/coupons', manageCoupons, async (req, res, next) => {
    try {
      const parsed = couponSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid coupon payload');
      const user = (req as AuthenticatedRequest).user;
      if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Authentication required');
      const coupon = await createCoupon(parsed.data, user.id, getRequestId(res));
      res.status(201).json({ coupon });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/admin/coupons/:id', manageCoupons, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.id).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid coupon id');
      }
      const parsed = couponUpdateSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid coupon payload');
      const user = (req as AuthenticatedRequest).user;
      if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Authentication required');
      const coupon = await updateCoupon(req.params.id, parsed.data, user.id, getRequestId(res));
      res.json({ coupon });
    } catch (err) {
      next(err);
    }
  });

  app.post('/checkout/quote', requireAuth, async (req, res, next) => {
    try {
      const schema = z.strictObject({
        addressId: objectId,
        items: z
          .array(z.strictObject({ variantId: objectId, qty: positiveInt }))
          .min(1)
          .max(100),
        couponCode: z.string().trim().min(3).max(32).optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid quote payload');
      const actor = (req as AuthenticatedRequest).user!;
      const address = await AddressModel.findOne({
        _id: parsed.data.addressId,
        userId: actor.id,
        deletedAt: { $exists: false },
      }).lean();
      if (!address) throw new HttpError(404, 'ADDRESS_NOT_FOUND', 'Saved address not found');
      const deliveryRate = await DeliveryRateModel.findOne({
        upazilaId: address.upazilaId,
        isActive: true,
      }).lean();
      if (!deliveryRate) {
        throw new HttpError(
          503,
          'DELIVERY_CONFIGURATION_MISSING',
          'Delivery is not configured for address',
        );
      }

      const variantIds = [...new Set(parsed.data.items.map((item) => item.variantId))];
      const variants = await VariantModel.find({
        _id: { $in: variantIds },
        status: 'active',
      }).lean();
      if (variants.length !== variantIds.length) {
        throw new HttpError(422, 'ITEM_UNAVAILABLE', 'One or more variants are unavailable');
      }
      const productIds = [...new Set(variants.map((variant) => String(variant.productId)))];
      const publishedProductIds = new Set(
        (
          await ProductModel.find({ _id: { $in: productIds }, status: 'published' })
            .select('_id')
            .lean()
        ).map((product) => String(product._id)),
      );
      if (variants.some((variant) => !publishedProductIds.has(String(variant.productId)))) {
        throw new HttpError(422, 'ITEM_UNAVAILABLE', 'One or more products are unavailable');
      }
      const byId = new Map(variants.map((variant) => [String(variant._id), variant]));
      const lines = parsed.data.items.map((item) => {
        const variant = byId.get(item.variantId);
        if (!variant) throw new HttpError(422, 'ITEM_UNAVAILABLE', 'Variant is unavailable');
        return { unitPricePoisha: variant.pricePoisha, qty: item.qty };
      });
      let subtotalPoisha = 0;
      for (const line of lines) {
        const lineTotalPoisha = line.unitPricePoisha * line.qty;
        if (
          !Number.isSafeInteger(lineTotalPoisha) ||
          !Number.isSafeInteger(subtotalPoisha + lineTotalPoisha)
        ) {
          throw new HttpError(422, 'VALIDATION_ERROR', 'Quote total exceeds safe integer range');
        }
        subtotalPoisha += lineTotalPoisha;
      }
      const coupon = parsed.data.couponCode
        ? await findApplicableCoupon(parsed.data.couponCode, subtotalPoisha)
        : undefined;
      res.json({
        quote: calculateQuote({
          lines,
          deliveryChargePoisha: deliveryRate.deliveryChargePoisha,
          ...(coupon ? { coupon } : {}),
        }),
        zoneCode: deliveryRate.zoneCode,
        coupon: coupon ? { code: coupon.code, type: coupon.type, value: coupon.value } : null,
      });
    } catch (err) {
      next(err);
    }
  });

  // Retain coupon references for order snapshots: delete means archive.
  app.delete('/admin/coupons/:id', manageCoupons, async (req, res, next) => {
    try {
      if (!objectId.safeParse(req.params.id).success) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid coupon id');
      }
      const user = (req as AuthenticatedRequest).user;
      if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Authentication required');
      const coupon = await CouponModel.findById(req.params.id).lean();
      if (!coupon) throw new HttpError(404, 'NOT_FOUND', 'Coupon not found');
      await updateCoupon(req.params.id, { isActive: false }, user.id, getRequestId(res));
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });
}
