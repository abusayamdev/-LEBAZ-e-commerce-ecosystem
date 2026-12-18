import { Types } from 'mongoose';

import { HttpError } from '../../lib/http-error';
import { getAvailabilityMap } from '../inventory/inventory.service';
import { ProductModel } from '../catalog/product.model';
import { VariantModel } from '../catalog/variant.model';
import { CartModel } from './cart.model';
import { WishlistModel } from './wishlist.model';

function userObjectId(userId: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(userId)) {
    throw new HttpError(401, 'UNAUTHORIZED', 'Invalid authenticated user identifier');
  }
  return new Types.ObjectId(userId);
}

async function ensureCart(userId: Types.ObjectId) {
  try {
    return await CartModel.findOneAndUpdate(
      { userId },
      { $setOnInsert: { userId, items: [] } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );
  } catch (err) {
    if (err && typeof err === 'object' && (err as { code?: number }).code === 11000) {
      const cart = await CartModel.findOne({ userId });
      if (cart) return cart;
    }
    throw err;
  }
}

async function assertPurchasableVariant(variantId: string) {
  const variant = await VariantModel.findById(variantId).lean();
  if (!variant || variant.status !== 'active') {
    throw new HttpError(404, 'VARIANT_UNAVAILABLE', 'Variant is not available for cart');
  }
  const product = await ProductModel.findOne({
    _id: variant.productId,
    status: 'published',
  }).lean();
  if (!product)
    throw new HttpError(404, 'PRODUCT_UNAVAILABLE', 'Product is not available for cart');
  return variant;
}

export async function getCart(userId: string) {
  const userIdObject = userObjectId(userId);
  const cart = await CartModel.findOne({ userId: userIdObject }).lean();
  if (!cart) return { items: [] };

  const cartItems = cart.items as { variantId: Types.ObjectId; qty: number; addedAt: Date }[];
  const variantIds = cartItems.map((item) => item.variantId);
  const variants = await VariantModel.find({ _id: { $in: variantIds } }).lean();
  const products = await ProductModel.find({
    _id: { $in: variants.map((variant) => variant.productId) },
  }).lean();
  const availability = await getAvailabilityMap(variants.map((variant) => String(variant._id)));
  const variantMap = new Map(variants.map((variant) => [String(variant._id), variant]));
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  return {
    items: cartItems.map((item) => {
      const variant = variantMap.get(String(item.variantId));
      const product = variant ? productMap.get(String(variant.productId)) : undefined;
      const availableQty = variant ? (availability.get(String(variant._id)) ?? 0) : 0;
      return {
        variantId: String(item.variantId),
        qty: item.qty,
        addedAt: item.addedAt,
        variant:
          variant && product
            ? {
                id: String(variant._id),
                sku: variant.sku,
                size: variant.size,
                sizeCode: variant.sizeCode,
                colourBn: variant.colourBn,
                colourEn: variant.colourEn,
                pricePoisha: variant.pricePoisha,
                status: variant.status,
                isAvailable: availableQty > 0,
                canPurchase:
                  variant.status === 'active' &&
                  product.status === 'published' &&
                  availableQty >= item.qty,
                product: {
                  slug: product.slug,
                  nameBn: product.nameBn,
                  nameEn: product.nameEn,
                  images: product.images,
                },
              }
            : null,
      };
    }),
  };
}

export async function addCartItem(userId: string, variantId: string, qty: number) {
  if (!Number.isInteger(qty) || qty < 1) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'qty must be a positive integer');
  }
  await assertPurchasableVariant(variantId);
  const userIdObject = userObjectId(userId);
  const variantObjectId = new Types.ObjectId(variantId);
  await ensureCart(userIdObject);

  const increment = await CartModel.updateOne(
    { userId: userIdObject, 'items.variantId': variantObjectId },
    { $inc: { 'items.$.qty': qty } },
  );
  if (increment.matchedCount === 0) {
    const pushed = await CartModel.updateOne(
      { userId: userIdObject, 'items.variantId': { $ne: variantObjectId } },
      { $push: { items: { variantId: variantObjectId, qty, addedAt: new Date() } } },
    );
    if (pushed.modifiedCount === 0) {
      // A concurrent add inserted this variant after the first update checked.
      await CartModel.updateOne(
        { userId: userIdObject, 'items.variantId': variantObjectId },
        { $inc: { 'items.$.qty': qty } },
      );
    }
  }
  return getCart(userId);
}

export async function setCartItemQty(userId: string, variantId: string, qty: number) {
  if (!Number.isInteger(qty) || qty < 1) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'qty must be a positive integer');
  }
  const result = await CartModel.updateOne(
    { userId: userObjectId(userId), 'items.variantId': new Types.ObjectId(variantId) },
    { $set: { 'items.$.qty': qty } },
  );
  if (!result.matchedCount) throw new HttpError(404, 'NOT_FOUND', 'Cart item not found');
  return getCart(userId);
}

export async function removeCartItem(userId: string, variantId: string) {
  const result = await CartModel.updateOne(
    { userId: userObjectId(userId) },
    { $pull: { items: { variantId: new Types.ObjectId(variantId) } } },
  );
  if (!result.matchedCount) throw new HttpError(404, 'NOT_FOUND', 'Cart not found');
  return getCart(userId);
}

export async function getWishlist(userId: string) {
  const wishlist = await WishlistModel.findOne({ userId: userObjectId(userId) }).lean();
  const items = (wishlist?.items ?? []) as { variantId: Types.ObjectId; addedAt: Date }[];
  return {
    items: items.map((item) => ({ variantId: String(item.variantId), addedAt: item.addedAt })),
  };
}

export async function addWishlistItem(userId: string, variantId: string) {
  if (!(await VariantModel.exists({ _id: variantId }))) {
    throw new HttpError(404, 'NOT_FOUND', 'Variant not found');
  }
  const userIdObject = userObjectId(userId);
  try {
    await WishlistModel.updateOne(
      { userId: userIdObject },
      { $setOnInsert: { userId: userIdObject, items: [] } },
      { upsert: true },
    );
  } catch (err) {
    if (!(err && typeof err === 'object' && (err as { code?: number }).code === 11000)) throw err;
  }
  await WishlistModel.updateOne(
    {
      userId: userIdObject,
      'items.variantId': {
        $ne: new Types.ObjectId(variantId),
      },
    },
    {
      $push: {
        items: {
          variantId: new Types.ObjectId(variantId),
          addedAt: new Date(),
        },
      },
    },
  );
  return getWishlist(userId);
}

export async function removeWishlistItem(userId: string, variantId: string) {
  await WishlistModel.updateOne(
    { userId: userObjectId(userId) },
    { $pull: { items: { variantId: new Types.ObjectId(variantId) } } },
  );
  return getWishlist(userId);
}
