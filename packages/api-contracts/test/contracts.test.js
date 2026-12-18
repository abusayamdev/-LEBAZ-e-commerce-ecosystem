const { test } = require('node:test');
const assert = require('node:assert/strict');
const { API_CONTRACT_VERSION } = require('../dist/index.js');

test('draft contract version marker exists', () => {
  assert.equal(API_CONTRACT_VERSION, '0.1.0-draft');
});
