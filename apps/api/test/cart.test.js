const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { connectDatabase, disconnectDatabase } = require('../dist/config/db.js');
const { CategoryModel } = require('../dist/modules/catalog/category.model.js');
const { ProductModel } = require('../dist/modules/catalog/product.model.js');
const { VariantModel } = require('../dist/modules/catalog/variant.model.js');
const { InventoryModel } = require('../dist/modules/inventory/inventory.model.js');
const {
  addCartItem,
  addWishlistItem,
  getCart,
  getWishlist,
  removeCartItem,
  removeWishlistItem,
  setCartItemQty,
} = require('../dist/modules/cart/cart.service.js');

function readTestUri() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return undefined;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*MONGODB_URI\s*=\s*(\S+)\s*$/);
    if (match) {
      const url = new URL(match[1]);
      url.pathname = '/lebaz_cart_test';
      return url.toString();
    }
  }
  return undefined;
}

const testUri = readTestUri();
const skipOpts = testUri ? {} : { skip: 'MONGODB_URI not configured in apps/api/.env' };

before(async () => {
  if (testUri) {
    await connectDatabase(testUri);
    await mongoose.connection.db.dropDatabase();
  }
}, { timeout: 120000 });

after(async () => {
  if (testUri) await mongoose.connection.db.dropDatabase();
  await disconnectDatabase();
});

test('authenticated cart merges lines, scopes by owner, and flags stale variants', skipOpts, async () => {
  const category = await CategoryModel.create({
    nameBn: 'টি-শার্ট',
    slug: 't-shirts',
    isPublished: true,
  });
  const product = await ProductModel.create({
    categoryId: category._id,
    slug: 'basic-tee',
    nameBn: 'বেসিক টি-শার্ট',
    shortDescBn: 'কার্ট টেস্ট',
    images: [{ url: 'https://example.test/tee.jpg' }],
    status: 'published',
  });
  const variant = await VariantModel.create({
    productId: product._id,
    sku: 'tee-001',
    size: 'M',
    sizeCode: 'm',
    colourBn: 'কালো',
    colourKey: 'black',
    pricePoisha: 50000,
    status: 'active',
  });
  await InventoryModel.create({ variantId: variant._id, stockOnHand: 4, reservedQty: 1 });
  const userA = new mongoose.Types.ObjectId().toString();
  const userB = new mongoose.Types.ObjectId().toString();

  await Promise.all([
    addCartItem(userA, String(variant._id), 1),
    addCartItem(userA, String(variant._id), 2),
  ]);
  const merged = await getCart(userA);
  assert.equal(merged.items.length, 1);
  assert.equal(merged.items[0].qty, 3);
  assert.equal(merged.items[0].variant.pricePoisha, 50000);
  assert.equal(merged.items[0].variant.canPurchase, true);
  assert.equal(Object.hasOwn(merged.items[0].variant, 'availableQty'), false);
  assert.deepEqual(await getCart(userB), { items: [] });

  await setCartItemQty(userA, String(variant._id), 2);
  assert.equal((await getCart(userA)).items[0].qty, 2);

  await addWishlistItem(userA, String(variant._id));
  await addWishlistItem(userA, String(variant._id));
  assert.equal((await getWishlist(userA)).items.length, 1);
  assert.equal((await getWishlist(userB)).items.length, 0);

  await VariantModel.updateOne({ _id: variant._id }, { $set: { status: 'inactive' } });
  const staleCart = await getCart(userA);
  assert.equal(staleCart.items[0].variant.status, 'inactive');
  assert.equal(staleCart.items[0].variant.canPurchase, false);

  await removeCartItem(userA, String(variant._id));
  await removeWishlistItem(userA, String(variant._id));
  assert.equal((await getCart(userA)).items.length, 0);
  assert.equal((await getWishlist(userA)).items.length, 0);
});
