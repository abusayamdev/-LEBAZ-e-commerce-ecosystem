import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const brandSchema = new Schema(
  {
    nameBn: { type: String, required: true, trim: true },
    nameEn: { type: String, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    logoUrl: { type: String, trim: true },
    websiteUrl: { type: String, trim: true },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
    sortOrder: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

brandSchema.index({ status: 1, sortOrder: 1 });

export type Brand = InferSchemaType<typeof brandSchema>;
export const BrandModel = mongoose.models.Brand ?? mongoose.model('Brand', brandSchema);
