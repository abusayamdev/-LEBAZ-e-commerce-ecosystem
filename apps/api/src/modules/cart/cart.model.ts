import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const cartItemSchema = new Schema(
  {
    variantId: { type: Schema.Types.ObjectId, ref: 'Variant', required: true },
    qty: { type: Number, required: true, min: 1, validate: Number.isInteger },
    addedAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false },
);

const cartSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true },
);

cartSchema.index({ userId: 1 }, { unique: true });

export type Cart = InferSchemaType<typeof cartSchema>;
export const CartModel = mongoose.models.Cart ?? mongoose.model('Cart', cartSchema);
