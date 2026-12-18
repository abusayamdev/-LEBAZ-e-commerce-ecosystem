const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { connectDatabase, disconnectDatabase } = require('../dist/config/db.js');
const { withTransaction, sortedUniqueIds } = require('../dist/lib/transaction.js');

/**
 * Transaction proof harness (PROMPT-009).
 * Choice recorded 2026-12-18: Atlas replica-set test database
 * (lebaz_txn_test, dropped after run) — mongodb-memory-server's bundled
 * mongod cannot start on this Windows host (missing VC++ redistributable,
 * STATUS_DLL_NOT_FOUND), while Atlas is a real replica set (verified
 * hello.setName + writable primary). Tests skip cleanly without a URI.
 */
function readEnvFileUri() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return undefined;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*MONGODB_URI\s*=\s*(\S+)\s*$/);
    if (match) {
      const url = new URL(match[1]);
      url.pathname = '/lebaz_txn_test';
      return url.toString();
    }
  }
  return undefined;
}

const testUri = readEnvFileUri();
const skipOpts = testUri ? {} : { skip: 'MONGODB_URI not configured in apps/api/.env' };

before(
  async () => {
    if (testUri) await connectDatabase(testUri);
  },
  { timeout: 120000 },
);

after(async () => {
  if (testUri) {
    await mongoose.connection.db.dropDatabase();
  }
  await disconnectDatabase();
});

test('sortedUniqueIds dedupes and sorts', () => {
  assert.deepEqual(sortedUniqueIds(['b', 'a', 'b', 'c']), ['a', 'b', 'c']);
});

test(
  'transaction commits atomically across collections',
  skipOpts,
  async () => {
    const db = mongoose.connection.db;
    await withTransaction(async (session) => {
      await db.collection('proof_a').insertOne({ n: 1 }, { session });
      await db.collection('proof_b').insertOne({ n: 2 }, { session });
    });
    assert.equal(await db.collection('proof_a').countDocuments(), 1);
    assert.equal(await db.collection('proof_b').countDocuments(), 1);
  },
  { timeout: 120000 },
);

test(
  'transaction aborts atomically on error (no partial writes)',
  skipOpts,
  async () => {
    const db = mongoose.connection.db;
    await assert.rejects(
      withTransaction(async (session) => {
        await db.collection('proof_a').insertOne({ n: 99 }, { session });
        throw new Error('forced abort for proof');
      }),
      /forced abort/,
    );
    assert.equal(await db.collection('proof_a').countDocuments({ n: 99 }), 0);
    assert.equal(await db.collection('proof_a').countDocuments(), 1);
  },
  { timeout: 120000 },
);
