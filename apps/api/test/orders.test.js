const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const express = require('express');
const { connectDatabase, disconnectDatabase } = require('../dist/config/db.js');
const { registerPricingRoutes } = require('../dist/modules/pricing/pricing.routes.js');
const {
  commitPrepaidAllocation,
  expireDuePrepaidReservations,
  expirePrepaidAllocation,
  releaseFailedPrepaidAllocation,
} = require('../dist/modules/orders/allocation.service.js');
const { placeOrder } = require('../dist/modules/orders/orders.service.js');
const { CheckoutConfigModel } = require('../dist/modules/orders/checkout-config.model.js');
const { DeliveryRateModel } = require('../dist/modules/orders/delivery-rate.model.js');
const { OrderModel } = require('../dist/modules/orders/order.model.js');
const { AddressModel } = require('../dist/modules/identity/address.model.js');
const { CategoryModel } = require('../dist/modules/catalog/category.model.js');
const { ProductModel } = require('../dist/modules/catalog/product.model.js');
const { VariantModel } = require('../dist/modules/catalog/variant.model.js');
const { InventoryModel } = require('../dist/modules/inventory/inventory.model.js');
const { MovementModel } = require('../dist/modules/inventory/movement.model.js');
const { CartModel } = require('../dist/modules/cart/cart.model.js');
const { AuditLogModel } = require('../dist/modules/audit/audit-log.model.js');
const { CouponModel } = require('../dist/modules/pricing/coupon.model.js');

function readTestUri() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return undefined;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*MONGODB_URI\s*=\s*(\S+)\s*$/);
    if (match) {
      const url = new URL(match[1]);
      url.pathname = '/lebaz_orders_test';
      return url.toString();
    }
  }
  return undefined;
}

const testUri = readTestUri();
const skipOpts = testUri ? {} : { skip: 'MONGODB_URI not configured in apps/api/.env' };

before(
  async () => {
    if (testUri) await connectDatabase(testUri);
  },
  { timeout: 120000 },
);
beforeEach(async () => {
  if (!testUri) return;
  await mongoose.connection.db.dropDatabase();
});
after(async () => {
  if (testUri) await mongoose.connection.db.dropDatabase();
  await disconnectDatabase();
});

async function setup({ stock = 3, qty = 1, users = 1 } = {}) {
  const category = await CategoryModel.create({
    nameBn: 'পোশাক',
    slug: `category-${new mongoose.Types.ObjectId()}`,
  });
  const product = await ProductModel.create({
    categoryId: category._id,
    slug: `product-${new mongoose.Types.ObjectId()}`,
    nameBn: 'শার্ট',
    shortDescBn: 'বর্ণনা',
    status: 'published',
  });
  const variant = await VariantModel.create({
    productId: product._id,
    sku: `SKU-${new mongoose.Types.ObjectId().toString().slice(-8)}`,
    size: 'M',
    sizeCode: 'm',
    colourBn: 'নীল',
    colourKey: 'blue',
    pricePoisha: 10000,
    status: 'active',
  });
  await InventoryModel.create({ variantId: variant._id, stockOnHand: stock, reservedQty: 0 });
  await CheckoutConfigModel.create({
    key: 'checkout',
    prepaidReservationMs: 900000,
    codConfirmationMs: 86400000,
  });
  const userIds = [];
  const addressIds = [];
  for (let index = 0; index < users; index += 1) {
    const userId = new mongoose.Types.ObjectId();
    const divisionId = new mongoose.Types.ObjectId();
    const districtId = new mongoose.Types.ObjectId();
    const upazilaId = new mongoose.Types.ObjectId();
    userIds.push(userId);
    const address = await AddressModel.create({
      userId,
      recipientName: `Customer ${index}`,
      phone: '+8801712345678',
      divisionId,
      districtId,
      upazilaId,
      addressDetail: 'Road 1',
      areaSnapshot: {
        divisionBn: 'ঢাকা',
        divisionEn: 'Dhaka',
        districtBn: 'ঢাকা',
        districtEn: 'Dhaka',
        upazilaBn: 'ধানমন্ডি',
        upazilaEn: 'Dhanmondi',
      },
    });
    addressIds.push(address._id);
    await DeliveryRateModel.create({
      upazilaId,
      zoneCode: 'TEST-ZONE',
      deliveryChargePoisha: 500,
    });
    await CartModel.create({ userId, items: [{ variantId: variant._id, qty }] });
  }
  return { category, product, variant, userIds, addressIds };
}

function request(userId, addressId, idempotencyKey, overrides = {}) {
  return placeOrder({
    userId: String(userId),
    actorName: 'Customer',
    request: {
      addressId: String(addressId),
      paymentMethod: 'cod',
      sourceChannel: 'web',
      ...overrides,
    },
    idempotencyKey,
    requestId: 'order-test-request',
  });
}

test(
  'placement snapshots server prices/address and reserves stock; same key replays and payload mismatch conflicts',
  skipOpts,
  async () => {
    const fixture = await setup();
    const first = await request(fixture.userIds[0], fixture.addressIds[0], 'same-order-key');
    assert.equal(first.order.totalPoisha, 10500);
    assert.equal(first.order.items[0].unitPricePoisha, 10000);
    assert.equal(first.order.shippingAddressSnapshot.zoneCode, 'TEST-ZONE');
    assert.equal(first.order.items[0].allocationStatus, 'reserved');
    assert.equal(first.order.allocationStatus, 'reserved');
    assert.equal(first.order.paymentStatus, 'cod_due');
    assert.equal(
      first.order.items[0].lineId.toString(),
      (await MovementModel.findOne()).orderLineId.toString(),
    );

    const replay = await request(fixture.userIds[0], fixture.addressIds[0], 'same-order-key');
    assert.equal(replay.idempotentReplay, true);
    assert.equal(String(replay.order._id), String(first.order._id));
    await assert.rejects(
      request(fixture.userIds[0], fixture.addressIds[0], 'same-order-key', {
        paymentMethod: 'prepaid',
      }),
      { code: 'IDEMPOTENCY_CONFLICT' },
    );
    await VariantModel.updateOne({ _id: fixture.variant._id }, { $set: { pricePoisha: 20000 } });
    const stored = await OrderModel.findById(first.order._id).lean();
    assert.equal(stored.items[0].unitPricePoisha, 10000);
    assert.equal(stored.totalPoisha, 10500);
    assert.equal(
      (await InventoryModel.findOne({ variantId: fixture.variant._id }).lean()).reservedQty,
      1,
    );
  },
);

test(
  'quote resolves delivery only from an authenticated owner address and server config',
  skipOpts,
  async () => {
    const fixture = await setup();
    const auth = {
      api: {
        getSession: async () => ({
          user: {
            id: String(fixture.userIds[0]),
            name: 'Customer',
            email: 'customer@test.local',
          },
        }),
      },
    };
    const app = express();
    app.use(express.json());
    registerPricingRoutes(app, auth);
    const server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    try {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/checkout/quote`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          addressId: String(fixture.addressIds[0]),
          items: [{ variantId: String(fixture.variant._id), qty: 1 }],
        }),
      });
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.quote.deliveryChargePoisha, 500);
      assert.equal(body.zoneCode, 'TEST-ZONE');
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  },
);

test(
  'simultaneous last-unit placements allow exactly one order and never oversell',
  skipOpts,
  async () => {
    const fixture = await setup({ stock: 1, users: 2 });
    const outcomes = await Promise.allSettled([
      request(fixture.userIds[0], fixture.addressIds[0], 'last-unit-key-001'),
      request(fixture.userIds[1], fixture.addressIds[1], 'last-unit-key-002'),
    ]);
    assert.equal(outcomes.filter((result) => result.status === 'fulfilled').length, 1);
    assert.equal(outcomes.filter((result) => result.status === 'rejected').length, 1);
    const inventory = await InventoryModel.findOne({ variantId: fixture.variant._id }).lean();
    assert.equal(inventory.reservedQty, 1);
    assert.equal(await OrderModel.countDocuments({}), 1);
    assert.equal(await MovementModel.countDocuments({ type: 'reserve' }), 1);
  },
);

test(
  'coupon redemption and immutable coupon snapshot commit with the order transaction',
  skipOpts,
  async () => {
    const fixture = await setup();
    const now = new Date();
    const coupon = await CouponModel.create({
      code: 'ORDER-COUPON',
      type: 'percent',
      value: 2500,
      minOrderPoisha: 0,
      startsAt: new Date(now.getTime() - 60_000),
      endsAt: new Date(now.getTime() + 60_000),
      totalLimit: 1,
      perCustomerLimit: 1,
      redeemedCount: 0,
      isActive: true,
    });
    const result = await request(fixture.userIds[0], fixture.addressIds[0], 'coupon-order-key', {
      couponCode: coupon.code,
    });
    assert.equal(result.order.discountPoisha, 2500);
    assert.equal(result.order.totalPoisha, 8000);
    assert.equal(result.order.couponSnapshot.code, coupon.code);
    assert.equal(result.order.couponRedemptionCounted, true);
    assert.equal((await CouponModel.findById(coupon._id).lean()).redeemedCount, 1);
  },
);

test('concurrent orders cannot exceed the same customer coupon limit', skipOpts, async () => {
  const fixture = await setup({ stock: 3 });
  const now = new Date();
  const coupon = await CouponModel.create({
    code: 'CUSTOMER-LIMIT',
    type: 'flat',
    value: 1000,
    startsAt: new Date(now.getTime() - 60_000),
    endsAt: new Date(now.getTime() + 60_000),
    totalLimit: 2,
    perCustomerLimit: 1,
    redeemedCount: 0,
    isActive: true,
  });
  const outcomes = await Promise.allSettled([
    request(fixture.userIds[0], fixture.addressIds[0], 'customer-coupon-key-01', {
      couponCode: coupon.code,
    }),
    request(fixture.userIds[0], fixture.addressIds[0], 'customer-coupon-key-02', {
      couponCode: coupon.code,
    }),
  ]);
  assert.equal(outcomes.filter((result) => result.status === 'fulfilled').length, 1);
  assert.equal(outcomes.filter((result) => result.status === 'rejected').length, 1);
  assert.equal((await CouponModel.findById(coupon._id).lean()).redeemedCount, 1);
  assert.equal(await OrderModel.countDocuments({ couponRedemptionCounted: true }), 1);
});

test(
  'missing timer or delivery mapping fails closed before writing order or stock',
  skipOpts,
  async () => {
    const fixture = await setup();
    await CheckoutConfigModel.deleteMany({});
    await assert.rejects(request(fixture.userIds[0], fixture.addressIds[0], 'missing-config-key'), {
      code: 'CHECKOUT_CONFIGURATION_MISSING',
    });
    await CheckoutConfigModel.create({ key: 'checkout', codConfirmationMs: 1000 });
    await DeliveryRateModel.deleteMany({});
    await assert.rejects(request(fixture.userIds[0], fixture.addressIds[0], 'missing-zone-key'), {
      code: 'DELIVERY_CONFIGURATION_MISSING',
    });
    assert.equal(await OrderModel.countDocuments({}), 0);
    assert.equal(
      (await InventoryModel.findOne({ variantId: fixture.variant._id }).lean()).reservedQty,
      0,
    );
  },
);

test(
  'failed multi-line reservation rolls back all counters, movements and order writes',
  skipOpts,
  async () => {
    const fixture = await setup({ stock: 0 });
    const second = await VariantModel.create({
      _id: new mongoose.Types.ObjectId('000000000000000000000001'),
      productId: fixture.product._id,
      sku: `SKU-${new mongoose.Types.ObjectId().toString().slice(-8)}`,
      size: 'L',
      sizeCode: 'l',
      colourBn: 'কালো',
      colourKey: 'black',
      pricePoisha: 15000,
      status: 'active',
    });
    await InventoryModel.create({ variantId: second._id, stockOnHand: 2, reservedQty: 0 });
    await CartModel.updateOne(
      { userId: fixture.userIds[0] },
      { $push: { items: { variantId: second._id, qty: 1 } } },
    );
    await assert.rejects(request(fixture.userIds[0], fixture.addressIds[0], 'rollback-key-001'), {
      code: 'INSUFFICIENT_STOCK',
    });
    assert.equal(await OrderModel.countDocuments({}), 0);
    assert.equal(await MovementModel.countDocuments({}), 0);
    assert.equal(await AuditLogModel.countDocuments({}), 0);
    assert.equal((await InventoryModel.findOne({ variantId: second._id }).lean()).reservedQty, 0);
  },
);

test(
  'prepaid success commits stock exactly once; payment failure releases reservation exactly once',
  skipOpts,
  async () => {
    const fixture = await setup({ stock: 5, users: 2 });
    const committed = await request(
      fixture.userIds[0],
      fixture.addressIds[0],
      'commit-allocation-key',
      { paymentMethod: 'prepaid' },
    );
    const now = new Date();
    assert.equal(
      await commitPrepaidAllocation(String(committed.order._id), 'commit-allocation-test', now),
      true,
    );
    assert.equal(
      await commitPrepaidAllocation(String(committed.order._id), 'commit-allocation-test-retry', now),
      false,
    );
    const committedOrder = await OrderModel.findById(committed.order._id).lean();
    assert.equal(committedOrder.allocationStatus, 'committed');
    assert.equal(committedOrder.items[0].allocationStatus, 'committed');
    assert.equal(committedOrder.reservationExpiresAt, undefined);

    const failed = await request(
      fixture.userIds[1],
      fixture.addressIds[1],
      'failed-allocation-key',
      { paymentMethod: 'prepaid' },
    );
    assert.equal(
      await releaseFailedPrepaidAllocation(String(failed.order._id), 'release-allocation-test', now),
      true,
    );
    assert.equal(
      await releaseFailedPrepaidAllocation(String(failed.order._id), 'release-allocation-retry', now),
      false,
    );
    const inventory = await InventoryModel.findOne({ variantId: fixture.variant._id }).lean();
    assert.equal(inventory.stockOnHand, 4);
    assert.equal(inventory.reservedQty, 0);
    assert.equal(await MovementModel.countDocuments({ type: 'commit' }), 1);
    assert.equal(await MovementModel.countDocuments({ type: 'release' }), 1);
  },
);

test(
  'expiry sweep expires only due unpaid prepaid reservations and releases coupon once',
  skipOpts,
  async () => {
    const fixture = await setup({ stock: 4, users: 2 });
    const now = new Date();
    const coupon = await CouponModel.create({
      code: 'EXPIRY-COUPON',
      type: 'flat',
      value: 1000,
      startsAt: new Date(now.getTime() - 60_000),
      endsAt: new Date(now.getTime() + 60_000),
      totalLimit: 2,
      redeemedCount: 0,
      isActive: true,
    });
    const prepaid = await request(
      fixture.userIds[0],
      fixture.addressIds[0],
      'expiry-prepaid-key',
      { paymentMethod: 'prepaid', couponCode: coupon.code },
    );
    const cod = await request(fixture.userIds[1], fixture.addressIds[1], 'expiry-cod-key');
    const past = new Date(now.getTime() - 1000);
    await OrderModel.updateMany(
      { _id: { $in: [prepaid.order._id, cod.order._id] } },
      { $set: { reservationExpiresAt: past } },
    );

    const result = await expireDuePrepaidReservations({ now, requestId: 'expiry-sweep-test' });
    assert.deepEqual(result, { scanned: 1, expired: 1 });
    const expiredOrder = await OrderModel.findById(prepaid.order._id).lean();
    const untouchedCod = await OrderModel.findById(cod.order._id).lean();
    assert.equal(expiredOrder.allocationStatus, 'expired');
    assert.equal(expiredOrder.items[0].allocationStatus, 'expired');
    assert.equal(expiredOrder.couponRedemptionCounted, false);
    assert.equal(expiredOrder.reservationExpiresAt, undefined);
    assert.equal(untouchedCod.allocationStatus, 'reserved');
    assert.equal((await CouponModel.findById(coupon._id).lean()).redeemedCount, 0);
    const inventory = await InventoryModel.findOne({ variantId: fixture.variant._id }).lean();
    assert.equal(inventory.reservedQty, 1);
    assert.equal(inventory.stockOnHand - inventory.reservedQty, 3);
    assert.equal(await MovementModel.countDocuments({ type: 'expire' }), 1);
  },
);

test(
  'prepaid expiry racing a verified commit has exactly one allocation winner',
  skipOpts,
  async () => {
    const fixture = await setup({ stock: 1 });
    const placed = await request(
      fixture.userIds[0],
      fixture.addressIds[0],
      'allocation-race-key',
      { paymentMethod: 'prepaid' },
    );
    const expiresAt = new Date(placed.order.reservationExpiresAt);
    const outcomes = await Promise.all([
      commitPrepaidAllocation(
        String(placed.order._id),
        'allocation-race-commit',
        new Date(expiresAt.getTime() - 1),
      ),
      expirePrepaidAllocation(
        String(placed.order._id),
        'allocation-race-expire',
        new Date(expiresAt.getTime() + 1),
      ),
    ]);
    assert.equal(outcomes.filter(Boolean).length, 1);
    const order = await OrderModel.findById(placed.order._id).lean();
    const inventory = await InventoryModel.findOne({ variantId: fixture.variant._id }).lean();
    assert.ok(['committed', 'expired'].includes(order.allocationStatus));
    assert.equal(order.items[0].allocationStatus, order.allocationStatus);
    assert.equal(inventory.reservedQty, 0);
    assert.ok([0, 1].includes(inventory.stockOnHand));
    assert.equal(await MovementModel.countDocuments({ orderId: placed.order._id }), 2);
  },
);
