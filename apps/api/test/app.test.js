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

test('CORS allows configured origins and blocks others', async () => {
  const corsServer = createApp({ corsOrigins: ['http://localhost:3000'] }).listen(0);
  await new Promise((resolve) => corsServer.once('listening', resolve));
  const url = `http://127.0.0.1:${corsServer.address().port}`;
  try {
    // Preflight from an allowed origin exposes the auth/request headers.
    const preflight = await fetch(`${url}/api/auth/sign-in/email`, {
      method: 'OPTIONS',
      headers: {
        origin: 'http://localhost:3000',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'content-type, authorization',
      },
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('access-control-allow-origin'), 'http://localhost:3000');
    assert.match(preflight.headers.get('access-control-allow-headers') ?? '', /authorization/);
    assert.match(preflight.headers.get('access-control-expose-headers') ?? '', /set-auth-token/);

    // Disallowed origin gets no allow-origin header (browser blocks it).
    const blocked = await fetch(`${url}/health`, {
      method: 'OPTIONS',
      headers: { origin: 'http://evil.example' },
    });
    assert.equal(blocked.status, 204);
    assert.equal(blocked.headers.get('access-control-allow-origin'), null);

    // Simple GET from an allowed origin carries the CORS headers.
    const get = await fetch(`${url}/health`, { headers: { origin: 'http://localhost:3000' } });
    assert.equal(get.headers.get('access-control-allow-origin'), 'http://localhost:3000');
  } finally {
    await new Promise((resolve) => corsServer.close(resolve));
  }
});
