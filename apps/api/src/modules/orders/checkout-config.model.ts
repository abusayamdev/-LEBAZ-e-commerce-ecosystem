import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const checkoutConfigSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'checkout' },
    prepaidReservationMs: { type: Number, min: 1, validate: Number.isSafeInteger },
    codConfirmationMs: { type: Number, min: 1, validate: Number.isSafeInteger },
    allocationExpiryPollMs: { type: Number, min: 1, validate: Number.isSafeInteger },
  },
  { timestamps: true, collection: 'checkout_configs' },
);

export type CheckoutConfig = InferSchemaType<typeof checkoutConfigSchema>;
export const CheckoutConfigModel =
  mongoose.models.CheckoutConfig ?? mongoose.model('CheckoutConfig', checkoutConfigSchema);
