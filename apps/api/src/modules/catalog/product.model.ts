import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const imageSchema = new Schema(
  {
    url: { type: String, required: true },
    altBn: { type: String },
    altEn: { type: String },
    sortOrder: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
);

const sizeChartRowSchema = new Schema(
  {
    sizeCode: { type: String, required: true, trim: true, lowercase: true },
    labelBn: { type: String, required: true },
    labelEn: { type: String },
    valueBn: { type: String, required: true },
    valueEn: { type: String },
  },
  { _id: false },
);

const sizeChartSchema = new Schema(
  {
    unit: { type: String, enum: ['cm', 'inch'], required: true },
    rows: { type: [sizeChartRowSchema], default: [] },
  },
  { _id: false },
);

const productSchema = new Schema(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand' },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    nameBn: { type: String, required: true, trim: true },
    nameEn: { type: String, trim: true },
    shortDescBn: { type: String, required: true },
    shortDescEn: { type: String },
    longDescBn: { type: String },
    longDescEn: { type: String },
    fabricBn: { type: String },
    fabricEn: { type: String },
    careBn: { type: String },
    careEn: { type: String },
    images: { type: [imageSchema], default: [] },
    sizeChart: { type: sizeChartSchema },
    tags: { type: [String], default: [] },
    seoTitleBn: { type: String },
    seoTitleEn: { type: String },
    seoDescriptionBn: { type: String },
    seoDescriptionEn: { type: String },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  },
  { timestamps: true },
);

productSchema.index({ categoryId: 1, status: 1 });
productSchema.index({ brandId: 1, status: 1 });
productSchema.index({ status: 1, createdAt: -1 });

export type Product = InferSchemaType<typeof productSchema>;
export const ProductModel = mongoose.models.Product ?? mongoose.model('Product', productSchema);
