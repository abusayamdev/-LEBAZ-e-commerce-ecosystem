const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../dist/app.js');

let server;
let baseUrl;

before(async () => {
  server = createApp({ corsOrigins: ['https://store.example'] }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /health and /ready return ok payload', async () => {
  for (const path of ['/health', '/ready']) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
    assert.ok(res.headers.get('x-request-id'));
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
  }
});

test('unknown route returns the standard error envelope with matching requestId', async () => {
  const res = await fetch(`${baseUrl}/no-such-route`, {
    headers: { 'x-request-id': 'test-req-1' },
  });
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error.code, 'NOT_FOUND');
  assert.equal(body.error.requestId, 'test-req-1');
  assert.equal(res.headers.get('x-request-id'), 'test-req-1');
});

test('CORS allows only configured origins and handles a constrained preflight', async () => {
  const allowed = await fetch(`${baseUrl}/health`, {
    headers: { origin: 'https://store.example' },
  });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://store.example');
  assert.match(allowed.headers.get('vary'), /Origin/i);

  const preflight = await fetch(`${baseUrl}/orders`, {
    method: 'OPTIONS',
    headers: {
      origin: 'https://store.example',
      'access-control-request-method': 'POST',
      'access-control-request-headers': 'content-type, idempotency-key',
    },
  });
  assert.equal(preflight.status, 204);
  assert.match(preflight.headers.get('access-control-allow-methods'), /POST/);
  assert.doesNotMatch(preflight.headers.get('access-control-allow-headers'), /cookie/i);
  assert.equal(preflight.headers.get('access-control-allow-credentials'), null);

  const denied = await fetch(`${baseUrl}/health`, {
    headers: { origin: 'https://unlisted.example' },
  });
  assert.equal(denied.status, 403);
  assert.equal((await denied.json()).error.code, 'CORS_ORIGIN_DENIED');

  const deniedHeader = await fetch(`${baseUrl}/orders`, {
    method: 'OPTIONS',
    headers: {
      origin: 'https://store.example',
      'access-control-request-method': 'POST',
      'access-control-request-headers': 'x-unapproved-header',
    },
  });
  assert.equal(deniedHeader.status, 403);
  assert.equal((await deniedHeader.json()).error.code, 'CORS_HEADERS_DENIED');

  const deniedMethod = await fetch(`${baseUrl}/orders`, {
    method: 'OPTIONS',
    headers: {
      origin: 'https://store.example',
      'access-control-request-method': 'CONNECT',
    },
  });
  assert.equal(deniedMethod.status, 403);
  assert.equal((await deniedMethod.json()).error.code, 'CORS_METHOD_DENIED');
});

test('request parser returns safe errors for malformed and oversized JSON', async () => {
  const malformed = await fetch(`${baseUrl}/no-such-route`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{',
  });
  assert.equal(malformed.status, 400);
  assert.equal((await malformed.json()).error.code, 'INVALID_JSON');

  const oversized = await fetch(`${baseUrl}/no-such-route`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ value: 'x'.repeat(110 * 1024) }),
  });
  assert.equal(oversized.status, 413);
  assert.equal((await oversized.json()).error.code, 'PAYLOAD_TOO_LARGE');
});
