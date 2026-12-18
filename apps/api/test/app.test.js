const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../dist/app.js');

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0);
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
