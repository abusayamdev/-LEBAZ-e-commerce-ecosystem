import mongoose, { Schema, type InferSchemaType } from 'mongoose';

/** Variant stock counters (1:1 with variant). Invariant: reservedQty <= stockOnHand. */
const inventorySchema = new Schema(
  {
    variantId: { type: Schema.Types.ObjectId, ref: 'Variant', required: true, unique: true },
    stockOnHand: { type: Number, default: 0, min: 0 },
    reservedQty: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator(this: { stockOnHand?: number; reservedQty?: number }) {
          if (this.reservedQty === undefined || this.stockOnHand === undefined) return true;
          return this.reservedQty <= this.stockOnHand;
        },
        message: 'reservedQty must not exceed stockOnHand',
      },
    },
    // OQ-13 is OPEN: don't silently seed the proposed threshold of 5.
    lowStockThreshold: { type: Number, min: 0 },
    inventoryVersion: { type: Number, default: 0, min: 0 },
    lastCountAt: { type: Date },
  },
  { timestamps: true },
);

export type Inventory = InferSchemaType<typeof inventorySchema>;
export const InventoryModel =
  mongoose.models.Inventory ?? mongoose.model('Inventory', inventorySchema);

/** Derived availability — computed, never stored. */
export function availableOf(inv: { stockOnHand: number; reservedQty: number }): number {
  return inv.stockOnHand - inv.reservedQty;
}
