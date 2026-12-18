const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseEnv } = require('../dist/config/env.js');

test('parseEnv applies scaffold defaults', () => {
  const env = parseEnv({});
  assert.equal(env.NODE_ENV, 'development');
  assert.equal(env.PORT, 4000);
  assert.deepEqual(env.corsOrigins, []);
});

test('parseEnv splits CORS origins and coerces PORT', () => {
  const env = parseEnv({ PORT: '5050', CORS_ORIGINS: 'http://a.test, http://b.test' });
  assert.equal(env.PORT, 5050);
  assert.deepEqual(env.corsOrigins, ['http://a.test', 'http://b.test']);
});

test('parseEnv rejects an invalid PORT', () => {
  assert.throws(() => parseEnv({ PORT: '70000' }));
  assert.throws(() => parseEnv({ PORT: 'not-a-number' }));
});

test('parseEnv rejects wildcard, malformed, and non-origin CORS entries', () => {
  assert.throws(() => parseEnv({ CORS_ORIGINS: '*' }));
  assert.throws(() => parseEnv({ CORS_ORIGINS: 'https://store.example/path' }));
  assert.throws(() => parseEnv({ CORS_ORIGINS: 'javascript:alert(1)' }));
});
