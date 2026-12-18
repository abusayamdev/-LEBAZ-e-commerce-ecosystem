import mongoose, { Schema, type InferSchemaType } from 'mongoose';

/** Server-configured area→zone delivery rate. Intentionally has no seed/default rates. */
const deliveryRateSchema = new Schema(
  {
    upazilaId: { type: Schema.Types.ObjectId, required: true, unique: true },
    zoneCode: { type: String, required: true, trim: true, uppercase: true },
    deliveryChargePoisha: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    isActive: { type: Boolean, required: true, default: true },
  },
  { timestamps: true, collection: 'delivery_rates' },
);

export type DeliveryRate = InferSchemaType<typeof deliveryRateSchema>;
export const DeliveryRateModel =
  mongoose.models.DeliveryRate ?? mongoose.model('DeliveryRate', deliveryRateSchema);
