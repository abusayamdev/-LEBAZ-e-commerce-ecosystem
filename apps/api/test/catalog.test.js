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
const { AuditLogModel } = require('../dist/modules/audit/audit-log.model.js');
const {
  createBrand,
  createCategory,
  createProduct,
  createVariant,
  deleteCategory,
  getPublicProductBySlug,
  listBrands,
  listCategories,
  listPublicProducts,
  updateBrand,
  updateCategory,
  updateVariant,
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
  assert.equal(page.items[0].variants[0].isAvailable, true);
  assert.equal(Object.hasOwn(page.items[0].variants[0], 'availableQty'), false);

  const detail = await getPublicProductBySlug('cotton-shirt');
  assert.equal(detail.slug, 'cotton-shirt');
  assert.equal(detail.variants.length, 1);
});

test('category tree prevents cycles and protects referenced categories from deletion', skipOpts, async () => {
  const parent = await createCategory({
    nameBn: 'অ্যাক্সেসরিজ',
    slug: 'accessories',
    isPublished: true,
  });
  const child = await createCategory({
    parentId: String(parent._id),
    nameBn: 'ব্যাগ',
    slug: 'bags',
  });

  await assert.rejects(
    updateCategory(String(parent._id), { parentId: String(child._id) }),
    { code: 'VALIDATION_ERROR' },
  );
  await assert.rejects(deleteCategory(String(parent._id)), { code: 'CATEGORY_IN_USE' });
  const visible = await listCategories(true, 1, 1);
  assert.equal(visible.page, 1);
  assert.equal(visible.pageSize, 1);
  assert.equal(visible.totalItems, 2);

  await deleteCategory(String(child._id));
  await deleteCategory(String(parent._id));
});

test('archived brands are hidden from public lists and retained for references', skipOpts, async () => {
  const brand = await createBrand({ nameBn: 'ডেমো ব্র্যান্ড', slug: 'demo-brand' });
  await updateBrand(String(brand._id), { status: 'archived' });
  const category = await createCategory({
    nameBn: 'ডেমো ক্যাটাগরি',
    slug: 'demo-category',
  });
  await assert.rejects(
    createProduct({
      categoryId: String(category._id),
      brandId: String(brand._id),
      slug: 'archived-brand-product',
      nameBn: 'অপ্রকাশিত পণ্য',
      shortDescBn: 'পরীক্ষা',
    }),
    { code: 'INACTIVE_BRAND' },
  );
  const publicBrands = await listBrands(true);
  const adminBrands = await listBrands(false);
  assert.equal(publicBrands.items.some((item) => item.slug === 'demo-brand'), false);
  assert.equal(adminBrands.items.some((item) => item.slug === 'demo-brand'), true);
});

test('variants normalize duplicate keys and price changes write an audit record', skipOpts, async () => {
  const category = await CategoryModel.create({
    nameBn: 'কুর্তি',
    slug: 'kurtis',
    isPublished: true,
  });
  const product = await createProduct({
    categoryId: String(category._id),
    slug: 'printed-kurti',
    nameBn: 'প্রিন্টেড কুর্তি',
    shortDescBn: 'পরীক্ষার পণ্য',
  });
  const actorUserId = new mongoose.Types.ObjectId().toString();
  const variant = await createVariant(
    {
      productId: String(product._id),
      sku: 'kur-001',
      size: 'M',
      sizeCode: ' M ',
      colourBn: 'নীল',
      colourKey: 'Dark Blue',
      pricePoisha: 150000,
    },
    { actorUserId, requestId: 'variant-create' },
  );
  assert.equal(variant.sku, 'KUR-001');
  assert.equal(variant.sizeCode, 'm');
  assert.equal(variant.colourKey, 'dark-blue');

  await assert.rejects(
    createVariant(
      {
        productId: String(product._id),
        sku: 'kur-002',
        size: 'Medium',
        sizeCode: 'm',
        colourBn: 'নীল',
        colourKey: 'dark-blue',
        pricePoisha: 150000,
      },
      { actorUserId, requestId: 'variant-duplicate' },
    ),
    { code: 'DUPLICATE_VARIANT' },
  );

  await updateVariant(
    String(variant._id),
    { pricePoisha: 175000, compareAtPoisha: 200000 },
    { actorUserId, requestId: 'variant-price-update' },
  );
  const audits = await AuditLogModel.find({
    entityType: 'variants',
    entityId: variant._id,
  }).sort({ createdAt: 1 }).lean();
  assert.equal(audits.length, 2);
  assert.equal(audits[1].action, 'catalog.variant_price_changed');
  assert.deepEqual(audits[1].before, { pricePoisha: 150000, compareAtPoisha: null });
  assert.deepEqual(audits[1].after, { pricePoisha: 175000, compareAtPoisha: 200000 });
});
