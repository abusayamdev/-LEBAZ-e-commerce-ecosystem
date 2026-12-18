import mongoose, { Schema, type InferSchemaType } from 'mongoose';

export const MOVEMENT_TYPES = [
  'stock_in',
  'reserve',
  'commit',
  'release',
  'expire',
  'dispatch_out',
  'return_in',
  'quarantine_out',
  'write_off',
  'adjustment',
] as const;
export type MovementType = (typeof MOVEMENT_TYPES)[number];

/** Append-only stock ledger (DATA-DICTIONARY §11). qtyDelta = onHand change,
 *  reservedDelta = reservedQty change; sign rules enforced in the service. */
const movementSchema = new Schema(
  {
    variantId: { type: Schema.Types.ObjectId, ref: 'Variant', required: true },
    inventoryId: { type: Schema.Types.ObjectId, ref: 'Inventory', required: true },
    type: { type: String, enum: MOVEMENT_TYPES, required: true },
    qty: { type: Number, required: true, min: 1 },
    qtyDelta: { type: Number, default: 0 },
    reservedDelta: { type: Number, default: 0 },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    orderLineId: { type: Schema.Types.ObjectId },
    returnId: { type: Schema.Types.ObjectId, ref: 'Return' },
    actorUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    reason: { type: String, trim: true },
    // Idempotent transition key; omitted (never null) when not applicable (DB-07).
    movementKey: { type: String, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

movementSchema.index(
  { movementKey: 1 },
  { unique: true, partialFilterExpression: { movementKey: { $exists: true, $ne: null } } },
);
movementSchema.index({ variantId: 1, createdAt: -1 });
movementSchema.index({ orderId: 1 });

export type InventoryMovement = InferSchemaType<typeof movementSchema>;
export const MovementModel =
  mongoose.models.InventoryMovement ?? mongoose.model('InventoryMovement', movementSchema);
