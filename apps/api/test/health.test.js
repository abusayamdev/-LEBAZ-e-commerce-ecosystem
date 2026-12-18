const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getHealth } = require('../dist/health.js');

test('health payload reports ok', () => {
  assert.deepEqual(getHealth(), { status: 'ok' });
});
