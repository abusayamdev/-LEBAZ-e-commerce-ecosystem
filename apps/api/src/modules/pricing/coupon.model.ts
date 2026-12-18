import mongoose, { Schema, type InferSchemaType } from 'mongoose';

export const COUPON_TYPES = ['percent', 'flat', 'free_shipping'] as const;
export type CouponType = (typeof COUPON_TYPES)[number];
const safeInteger = { validator: Number.isSafeInteger, message: 'must be a safe integer' };

const couponSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      match: /^[A-Z0-9][A-Z0-9-]{2,31}$/,
    },
    type: { type: String, enum: COUPON_TYPES, required: true },
    value: { type: Number, required: true, min: 0, validate: safeInteger },
    minOrderPoisha: { type: Number, required: true, min: 0, default: 0, validate: safeInteger },
    maxDiscountPoisha: { type: Number, min: 0, validate: safeInteger },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    totalLimit: { type: Number, min: 1, validate: safeInteger },
    perCustomerLimit: { type: Number, min: 1, validate: safeInteger },
    redeemedCount: { type: Number, required: true, min: 0, default: 0, validate: safeInteger },
    isActive: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);

couponSchema.index({ isActive: 1, startsAt: 1, endsAt: 1 });
couponSchema.pre('validate', function validateCoupon() {
  if (this.endsAt <= this.startsAt) {
    this.invalidate('endsAt', 'endsAt must be later than startsAt');
  }
  if (
    (this.type === 'percent' &&
      (!Number.isInteger(this.value) || this.value < 1 || this.value > 10000)) ||
    (this.type === 'flat' && (!Number.isInteger(this.value) || this.value <= 0)) ||
    (this.type === 'free_shipping' && this.value !== 0)
  ) {
    this.invalidate('value', 'value is invalid for this coupon type');
  }
});

export type Coupon = InferSchemaType<typeof couponSchema>;
export const CouponModel = mongoose.models.Coupon ?? mongoose.model('Coupon', couponSchema);
