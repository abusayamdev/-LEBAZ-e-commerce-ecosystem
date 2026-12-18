const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { connectDatabase, disconnectDatabase } = require('../dist/config/db.js');
const { CategoryModel } = require('../dist/modules/catalog/category.model.js');
const { BrandModel } = require('../dist/modules/catalog/brand.model.js');
const { ProductModel } = require('../dist/modules/catalog/product.model.js');
const { VariantModel } = require('../dist/modules/catalog/variant.model.js');
const { InventoryModel } = require('../dist/modules/inventory/inventory.model.js');
const {
  getPublicProductBySlug,
  listPublicProducts,
} = require('../dist/modules/catalog/catalog.service.js');

function readTestUri() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return undefined;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*MONGODB_URI\s*=\s*(\S+)\s*$/);
    if (match) {
      const url = new URL(match[1]);
      url.pathname = '/lebaz_catalog_test';
      return url.toString();
    }
  }
  return undefined;
}

const testUri = readTestUri();
const skipOpts = testUri ? {} : { skip: 'MONGODB_URI not configured in apps/api/.env' };

before(async () => {
  if (testUri) await connectDatabase(testUri);
}, { timeout: 120000 });

after(async () => {
  if (testUri) await mongoose.connection.db.dropDatabase();
  await disconnectDatabase();
});

test('public product listing paginates and presents variant availability', skipOpts, async () => {
  const category = await CategoryModel.create({
    nameBn: 'শার্ট',
    slug: 'shirts',
    isPublished: true,
  });
  const brand = await BrandModel.create({ nameBn: 'লেবাজ', slug: 'lebaz' });
  const product = await ProductModel.create({
    categoryId: category._id,
    brandId: brand._id,
    slug: 'cotton-shirt',
    nameBn: 'কটন শার্ট',
    shortDescBn: 'আরামদায়ক শার্ট',
    images: [{ url: 'https://example.test/shirt.jpg' }],
    status: 'published',
  });
  const variant = await VariantModel.create({
    productId: product._id,
    sku: 'sh-001',
    size: 'M',
    sizeCode: ' M ',
    colourBn: 'নীল',
    colourKey: 'Dark Blue',
    pricePoisha: 125000,
  });
  await InventoryModel.create({
    variantId: variant._id,
    stockOnHand: 4,
    reservedQty: 1,
  });

  const page = await listPublicProducts({ page: 1, pageSize: 1, search: 'shirt' });
  assert.equal(page.totalItems, 1);
  assert.equal(page.items[0].id, String(product._id));
  assert.equal(page.items[0].brandId, String(brand._id));
  assert.equal(page.items[0].variants[0].sizeCode, 'm');
  assert.equal(page.items[0].variants[0].colourKey, 'dark-blue');
  assert.equal(page.items[0].variants[0].availableQty, 3);

  const detail = await getPublicProductBySlug('cotton-shirt');
  assert.equal(detail.slug, 'cotton-shirt');
  assert.equal(detail.variants.length, 1);
});
