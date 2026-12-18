import mongoose, { Schema, type InferSchemaType } from 'mongoose';

/** Category tree (DATA-DICTIONARY §6). No stored `depth` (DB-24): depth is
 *  computed by walking the parent chain (bounded, max 10) at read/service. */
const categorySchema = new Schema(
  {
    parentId: { type: Schema.Types.ObjectId, ref: 'Category', default: undefined },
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
    imageUrl: { type: String, trim: true },
    sortOrder: { type: Number, default: 0, min: 0 },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true },
);

categorySchema.index({ parentId: 1, sortOrder: 1, isPublished: 1 });

export type Category = InferSchemaType<typeof categorySchema>;
export const CategoryModel = mongoose.models.Category ?? mongoose.model('Category', categorySchema);
