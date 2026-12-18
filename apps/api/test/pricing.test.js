const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculateQuote, roundHalfUpRatio } = require('../dist/modules/pricing/pricing.service.js');

test('half-up integer rounding handles below, exact-half, and above cases', () => {
  assert.equal(roundHalfUpRatio(3, 10), 0);
  assert.equal(roundHalfUpRatio(1, 2), 1);
  assert.equal(roundHalfUpRatio(7, 2), 4);
});

test('percent discount is computed once on subtotal and then capped', () => {
  const uncapped = calculateQuote({
    lines: [{ unitPricePoisha: 33333, qty: 1 }],
    deliveryChargePoisha: 2500,
    coupon: { type: 'percent', value: 1000, minOrderPoisha: 0 },
  });
  assert.deepEqual(uncapped, {
    subtotalPoisha: 33333,
    discountPoisha: 3333,
    shippingDiscountPoisha: 0,
    deliveryChargePoisha: 2500,
    totalPoisha: 32500,
  });

  const capped = calculateQuote({
    lines: [{ unitPricePoisha: 33333, qty: 1 }],
    deliveryChargePoisha: 0,
    coupon: {
      type: 'percent',
      value: 10000,
      minOrderPoisha: 0,
      maxDiscountPoisha: 1000,
    },
  });
  assert.equal(capped.discountPoisha, 1000);

  const exactHalf = calculateQuote({
    lines: [{ unitPricePoisha: 33335, qty: 1 }],
    deliveryChargePoisha: 0,
    coupon: { type: 'percent', value: 1000, minOrderPoisha: 0 },
  });
  assert.equal(exactHalf.discountPoisha, 3334);
});

test('flat discount cannot reduce merchandise subtotal below zero', () => {
  const quote = calculateQuote({
    lines: [{ unitPricePoisha: 1000, qty: 1 }],
    deliveryChargePoisha: 500,
    coupon: { type: 'flat', value: 2000, minOrderPoisha: 0 },
  });
  assert.equal(quote.discountPoisha, 1000);
  assert.equal(quote.totalPoisha, 500);
});

test('free shipping keeps gross charge and records a separate shipping discount', () => {
  const quote = calculateQuote({
    lines: [{ unitPricePoisha: 10000, qty: 1 }],
    deliveryChargePoisha: 2500,
    coupon: { type: 'free_shipping', value: 0, minOrderPoisha: 0 },
  });
  assert.deepEqual(quote, {
    subtotalPoisha: 10000,
    discountPoisha: 0,
    shippingDiscountPoisha: 2500,
    deliveryChargePoisha: 2500,
    totalPoisha: 10000,
  });
});

test('pricing rejects unmet minimum, invalid quantities, and unsafe money values', () => {
  assert.throws(
    () =>
      calculateQuote({
        lines: [{ unitPricePoisha: 10, qty: 1 }],
        deliveryChargePoisha: 0,
        coupon: { type: 'flat', value: 1, minOrderPoisha: 11 },
      }),
    { code: 'COUPON_MINIMUM_NOT_MET' },
  );
  assert.throws(
    () => calculateQuote({ lines: [{ unitPricePoisha: 10, qty: 0 }], deliveryChargePoisha: 0 }),
    { code: 'VALIDATION_ERROR' },
  );
  assert.throws(() => roundHalfUpRatio(Number.MAX_SAFE_INTEGER + 1, 1), {
    code: 'VALIDATION_ERROR',
  });
});
