import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const orderLineSchema = new Schema(
  {
    lineId: { type: Schema.Types.ObjectId, required: true },
    productId: { type: Schema.Types.ObjectId, required: true },
    variantId: { type: Schema.Types.ObjectId, required: true },
    sku: { type: String, required: true },
    productNameBn: { type: String, required: true },
    productNameEn: { type: String },
    variantLabelBn: { type: String, required: true },
    variantLabelEn: { type: String },
    unitPricePoisha: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
    qty: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
    lineTotalPoisha: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
    allocationStatus: {
      type: String,
      required: true,
      enum: ['reserved', 'committed', 'released', 'expired', 'dispatched', 'returned'],
      default: 'reserved',
    },
  },
  { _id: false },
);

const addressSnapshotSchema = new Schema(
  {
    recipientName: {
      type: String,
      required: true,
    },
    phone: { type: String, required: true },
    divisionBn: { type: String, required: true },
    divisionEn: { type: String, required: true },
    districtBn: { type: String, required: true },
    districtEn: { type: String, required: true },
    upazilaBn: { type: String, required: true },
    upazilaEn: { type: String, required: true },
    addressDetail: { type: String, required: true },
    zoneCode: { type: String, required: true },
  },
  { _id: false },
);

const couponSnapshotSchema = new Schema(
  {
    code: { type: String, required: true },
    type: { type: String, required: true, enum: ['percent', 'flat', 'free_shipping'] },
    value: { type: Number, required: true },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    idempotencyKey: { type: String, required: true },
    requestHash: { type: String, required: true },
    customerSnapshot: {
      name: { type: String, required: true },
      phoneE164: { type: String, required: true },
    },
    shippingAddressSnapshot: { type: addressSnapshotSchema, required: true },
    items: { type: [orderLineSchema], required: true, validate: (v: unknown[]) => v.length > 0 },
    allocationStatus: {
      type: String,
      required: true,
      enum: ['reserved', 'committed', 'released', 'expired'],
      default: 'reserved',
    },
    subtotalPoisha: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    discountPoisha: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    deliveryChargePoisha: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    shippingDiscountPoisha: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    
    totalPoisha: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
    couponId: { type: Schema.Types.ObjectId },
    couponSnapshot: { type: couponSnapshotSchema },
    couponRedemptionCounted: { type: Boolean, required: true, default: false },
    paymentMethod: { type: String, required: true, enum: ['cod', 'prepaid'] },
    paymentStatus: { type: String, required: true, enum: ['cod_due', 'unpaid'] },
    fulfilmentStatus: { type: String, required: true, default: 'pending_confirmation' },
    reviewState: {
      type: String,
      required: true,
      enum: ['none', 'pending_review', 'cleared', 'rejected'],
      default: 'none',
    },
    confirmedBy: { type: Schema.Types.ObjectId },
    reservationExpiresAt: { type: Date },
    sourceChannel: { type: String, required: true, enum: ['web', 'app'], default: 'web' },
    placedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

orderSchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true });
orderSchema.index({ allocationStatus: 1, reservationExpiresAt: 1 });
orderSchema.index({ fulfilmentStatus: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1, createdAt: -1 });

export type Order = InferSchemaType<typeof orderSchema>;
export const OrderModel = mongoose.models.Order ?? mongoose.model('Order', orderSchema);
