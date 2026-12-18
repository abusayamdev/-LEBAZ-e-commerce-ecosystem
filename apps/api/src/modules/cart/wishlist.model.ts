import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const wishlistItemSchema = new Schema(
  {
    variantId: { type: Schema.Types.ObjectId, ref: 'Variant', required: true },
    addedAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false },
);

const wishlistSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [wishlistItemSchema], default: [] },
  },
  { timestamps: true },
);

export type Wishlist = InferSchemaType<typeof wishlistSchema>;
export const WishlistModel =
  mongoose.models.Wishlist ?? mongoose.model('Wishlist', wishlistSchema);
