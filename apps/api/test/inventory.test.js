const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { connectDatabase, disconnectDatabase } = require('../dist/config/db.js');
const { InventoryModel } = require('../dist/modules/inventory/inventory.model.js');
const { MovementModel } = require('../dist/modules/inventory/movement.model.js');
const { AuditLogModel } = require('../dist/modules/audit/audit-log.model.js');
const { stockIn, adjustStock } = require('../dist/modules/inventory/inventory.service.js');

function readTestUri() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return undefined;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*MONGODB_URI\s*=\s*(\S+)\s*$/);
    if (match) {
      const url = new URL(match[1]);
      url.pathname = '/lebaz_inventory_test';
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

test('stock-in and adjustment keep counters, ledger and audit in sync', skipOpts, async () => {
  const variantId = new mongoose.Types.ObjectId().toString();
  const inventory = await stockIn({
    variantId,
    qty: 8,
    movementKey: 'initial-stock',
    requestId: 'inventory-test-1',
  });
  assert.equal(inventory.stockOnHand, 8);
  assert.equal(inventory.inventoryVersion, 1);

  const adjusted = await adjustStock({
    variantId,
    qtyDelta: -3,
    reason: 'Count correction',
    movementKey: 'count-correction',
    requestId: 'inventory-test-2',
  });
  assert.equal(adjusted.stockOnHand, 5);
  assert.equal(adjusted.reservedQty, 0);

  await assert.rejects(
    adjustStock({
      variantId,
      qtyDelta: -6,
      reason: 'Invalid correction',
      requestId: 'inventory-test-3',
    }),
    { code: 'ADJUSTMENT_REJECTED' },
  );

  const movements = await MovementModel.find({ variantId }).sort({ createdAt: 1 }).lean();
  assert.equal(movements.length, 2);
  assert.equal(movements.reduce((sum, movement) => sum + movement.qtyDelta, 0), 5);
  assert.equal(movements[0].qtyDelta, 8);
  assert.equal(movements[1].qtyDelta, -3);

  const audits = await AuditLogModel.find({ entityType: 'inventories' }).sort({ createdAt: 1 }).lean();
  assert.equal(audits.length, 2);
  assert.deepEqual(Object.keys(audits[1].before).sort(), [
    'availableQty',
    'inventoryVersion',
    'reservedQty',
    'stockOnHand',
  ]);
  assert.equal(JSON.stringify(audits).includes('Count correction'), true);
  assert.equal(await InventoryModel.countDocuments({ variantId }), 1);
});

test('duplicate movement keys are rejected without mutating inventory', skipOpts, async () => {
  const variantId = new mongoose.Types.ObjectId().toString();
  await stockIn({ variantId, qty: 2, movementKey: 'same-key', requestId: 'dup-1' });
  await assert.rejects(
    stockIn({ variantId, qty: 2, movementKey: 'same-key', requestId: 'dup-2' }),
    { code: 'DUPLICATE_MOVEMENT' },
  );
  const inventory = await InventoryModel.findOne({ variantId }).lean();
  assert.equal(inventory.stockOnHand, 2);
  assert.equal(await MovementModel.countDocuments({ variantId }), 1);
});

test('adjustment cannot reduce on-hand below an existing reservation', skipOpts, async () => {
  const variantId = new mongoose.Types.ObjectId();
  await InventoryModel.create({ variantId, stockOnHand: 4, reservedQty: 3 });
  await assert.rejects(
    adjustStock({
      variantId: String(variantId),
      qtyDelta: -2,
      reason: 'Would consume reserved stock',
      requestId: 'reserved-guard',
    }),
    { code: 'ADJUSTMENT_REJECTED' },
  );
  const inventory = await InventoryModel.findOne({ variantId }).lean();
  assert.equal(inventory.stockOnHand, 4);
  assert.equal(inventory.reservedQty, 3);
  assert.equal(await MovementModel.countDocuments({ variantId }), 0);
});
