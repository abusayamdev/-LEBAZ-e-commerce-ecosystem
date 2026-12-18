const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { connectDatabase, disconnectDatabase } = require('../dist/config/db.js');
const { withTransaction } = require('../dist/lib/transaction.js');
const { CouponModel } = require('../dist/modules/pricing/coupon.model.js');
const {
  incrementCouponRedemption,
  releaseCouponRedemption,
} = require('../dist/modules/pricing/pricing.service.js');

function readTestUri() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return undefined;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*MONGODB_URI\s*=\s*(\S+)\s*$/);
    if (match) {
      const url = new URL(match[1]);
      url.pathname = '/lebaz_pricing_test';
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

after(async () => {
  if (testUri) await mongoose.connection.db.dropDatabase();
  await disconnectDatabase();
});

test(
  'concurrent coupon redemption with totalLimit=1 permits exactly one increment',
  skipOpts,
  async () => {
    const now = new Date();
    const coupon = await CouponModel.create({
      code: 'RACE-ONE',
      type: 'flat',
      value: 100,
      startsAt: new Date(now.getTime() - 60_000),
      endsAt: new Date(now.getTime() + 60_000),
      totalLimit: 1,
      redeemedCount: 0,
      isActive: true,
    });

    const results = await Promise.allSettled([
      withTransaction((session) => incrementCouponRedemption(String(coupon._id), session, { now })),
      withTransaction((session) => incrementCouponRedemption(String(coupon._id), session, { now })),
    ]);
    assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1);
    assert.equal(results.filter((result) => result.status === 'rejected').length, 1);
    assert.equal(await CouponModel.countDocuments({ redeemedCount: 1 }), 1);
  },
  { timeout: 120000 },
);

test(
  'coupon redemption release is idempotent when caller CAS says already released',
  skipOpts,
  async () => {
    const now = new Date();
    const coupon = await CouponModel.create({
      code: 'RELEASE-ONCE',
      type: 'flat',
      value: 100,
      startsAt: new Date(now.getTime() - 60_000),
      endsAt: new Date(now.getTime() + 60_000),
      redeemedCount: 1,
      isActive: true,
    });
    let counted = true;
    const claimRelease = async () => {
      if (!counted) return false;
      counted = false;
      return true;
    };

    const first = await withTransaction((session) =>
      releaseCouponRedemption(String(coupon._id), session, 'cancelled', claimRelease),
    );
    const second = await withTransaction((session) =>
      releaseCouponRedemption(String(coupon._id), session, 'cancelled', claimRelease),
    );
    assert.equal(first, true);
    assert.equal(second, false);
    const updated = await CouponModel.findById(coupon._id).lean();
    assert.equal(updated.redeemedCount, 0);
  },
  { timeout: 120000 },
);
