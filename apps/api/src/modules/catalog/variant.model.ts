import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const variantImageSchema = new Schema(
  {
    url: { type: String, required: true },
    altBn: { type: String },
    altEn: { type: String },
    sortOrder: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
);

/** Normalizers (DB-06): keys are trimmed/lowercased by setters; display
 *  strings (`size`, `colourBn/En`) are preserved as entered. */
const normalizeSizeCode = (v: string): string => v.trim().toLowerCase();
const normalizeColourKey = (v: string): string => v.trim().toLowerCase().replace(/\s+/g, '-');
const normalizeSku = (v: string): string => v.trim().toUpperCase();

const variantSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      set: normalizeSku,
      match: /^[A-Z0-9][A-Z0-9-]{2,63}$/,
    },
    size: { type: String, required: true, trim: true },
    sizeCode: { type: String, required: true, trim: true, set: normalizeSizeCode },
    colourBn: { type: String, required: true, trim: true },
    colourEn: { type: String, trim: true },
    colourKey: { type: String, required: true, trim: true, set: normalizeColourKey },
    colourCode: { type: String, match: /^#[0-9A-Fa-f]{6}$/ },
    pricePoisha: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: 'pricePoisha must be an integer' },
    },
    compareAtPoisha: {
      type: Number,
      min: 0,
      validate: [
        { validator: Number.isInteger, message: 'compareAtPoisha must be an integer' },
        {
          validator(this: { pricePoisha?: number; compareAtPoisha?: number | null }) {
            if (this.compareAtPoisha === undefined || this.compareAtPoisha === null) return true;
            return this.pricePoisha === undefined || this.compareAtPoisha >= this.pricePoisha;
          },
          message: 'compareAtPoisha must be >= pricePoisha',
        },
      ],
    },
    // Optional + omitted when unset (never explicit null) — see partial index (DB-07).
    barcode: { type: String, trim: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    images: { type: [variantImageSchema], default: [] },
  },
  { timestamps: true },
);

variantSchema.index(
  { barcode: 1 },
  { unique: true, partialFilterExpression: { barcode: { $exists: true, $ne: null } } },
);
variantSchema.index({ productId: 1, sizeCode: 1, colourKey: 1 }, { unique: true });
variantSchema.index({ productId: 1, status: 1 });

export type Variant = InferSchemaType<typeof variantSchema>;
export const VariantModel = mongoose.models.Variant ?? mongoose.model('Variant', variantSchema);
