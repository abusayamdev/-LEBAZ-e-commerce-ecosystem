const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { connectDatabase, disconnectDatabase } = require('../dist/config/db.js');
const { createAuth } = require('../dist/lib/auth.js');
const { createApp } = require('../dist/app.js');
const { RoleModel } = require('../dist/modules/identity/role.model.js');

/**
 * Identity integration proof (PROMPT-012/013):
 * Better Auth sign-up (role cannot be self-assigned) -> session ->
 * addresses (default switching) -> RBAC deny, then promote + allow.
 * Uses dedicated lebaz_id_test database on the configured Atlas replica
 * set; dropped after the run. Skips cleanly without MONGODB_URI in .env.
 */
function readTestUri() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return undefined;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*MONGODB_URI\s*=\s*(\S+)\s*$/);
    if (match) {
      const url = new URL(match[1]);
      url.pathname = '/lebaz_id_test';
      return url.toString();
    }
  }
  return undefined;
}

const testUri = readTestUri();
const skipOpts = testUri ? {} : { skip: 'MONGODB_URI not configured in apps/api/.env' };

let server;
let baseUrl;

before(
  async () => {
    if (!testUri) return;
    await connectDatabase(testUri);
    await RoleModel.create([
      { name: 'customer', displayNameBn: 'গ্রাহক', permissions: [], isSystem: true },
      {
        name: 'super_admin',
        displayNameBn: 'সুপার অ্যাডমিন',
        permissions: ['roles:manage'],
        isSystem: true,
      },
    ]);
    const auth = createAuth(mongoose.connection.getClient(), {
      secret: 'test-secret-at-least-32-chars-long!!',
      baseURL: 'http://localhost:4000',
      trustedOrigins: ['http://127.0.0.1:*'],
    });
    server = createApp({ auth }).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  },
  { timeout: 180000 },
);

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (testUri) await mongoose.connection.db.dropDatabase();
  await disconnectDatabase();
});

test(
  'signup blocks role escalation; addresses + RBAC flow works',
  skipOpts,
  async () => {
    const signUpRes = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: baseUrl },
      body: JSON.stringify({
        email: 'buyer@test.local',
        name: 'Test Buyer',
        password: 'supersecret123',
        phone: '+8801712345678',
        locale: 'bn',
        role: 'super_admin', // must be IGNORED (input:false)
      }),
    });
    assert.equal(signUpRes.status, 200);
    const cookie = signUpRes.headers
      .getSetCookie()
      .map((c) => c.split(';')[0])
      .join('; ');
    assert.ok(cookie.length > 0, 'session cookie issued');

    const sessionRes = await fetch(`${baseUrl}/api/auth/get-session`, {
      headers: { cookie },
    });
    assert.equal(sessionRes.status, 200);
    const session = await sessionRes.json();
    assert.equal(session.user.email, 'buyer@test.local');
    assert.equal(session.user.role ?? 'customer', 'customer');

    // Customer cannot list admin roles.
    const denied = await fetch(`${baseUrl}/admin/roles`, { headers: { cookie } });
    assert.equal(denied.status, 403);
    const deniedBody = await denied.json();
    assert.equal(deniedBody.error.code, 'FORBIDDEN');

    // Addresses: create default, then another default replaces it.
    const areaSnapshot = {
      divisionBn: 'ঢাকা',
      divisionEn: 'Dhaka',
      districtBn: 'ঢাকা',
      districtEn: 'Dhaka',
      upazilaBn: 'মিরপুর',
      upazilaEn: 'Mirpur',
    };
    const mkAddress = (detail) => ({
      recipientName: 'Test Buyer',
      phone: '+8801712345678',
      divisionId: new mongoose.Types.ObjectId().toString(),
      districtId: new mongoose.Types.ObjectId().toString(),
      upazilaId: new mongoose.Types.ObjectId().toString(),
      addressDetail: detail,
      areaSnapshot,
      isDefault: true,
    });

    const first = await fetch(`${baseUrl}/me/addresses`, {
      method: 'POST',
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify(mkAddress('House 1, Road 2')),
    });
    assert.equal(first.status, 201);

    const second = await fetch(`${baseUrl}/me/addresses`, {
      method: 'POST',
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify(mkAddress('House 9, Road 8')),
    });
    assert.equal(second.status, 201);

    const listRes = await fetch(`${baseUrl}/me/addresses`, { headers: { cookie } });
    assert.equal(listRes.status, 200);
    const { addresses } = await listRes.json();
    assert.equal(addresses.length, 2);
    assert.equal(addresses.filter((a) => a.isDefault).length, 1);

    // Promote to super_admin directly in DB (adapter collection is `user`),
    // then sign in again for a fresh session carrying the new role.
    const promo = await mongoose.connection.db
      .collection('user')
      .updateOne({ email: 'buyer@test.local' }, { $set: { role: 'super_admin' } });
    assert.equal(promo.matchedCount, 1, 'promoted user row must exist in adapter user collection');
    const signInRes = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: baseUrl },
      body: JSON.stringify({ email: 'buyer@test.local', password: 'supersecret123' }),
    });
    assert.equal(signInRes.status, 200);
    // Bearer transport (AD-22): sign-in exposes a fresh token that must
    // authenticate a subsequent request without any session cookie.
    const bearerToken = signInRes.headers.get('set-auth-token');
    assert.ok(bearerToken, 'sign-in exposes a bearer token');
    const meRes = await fetch(`${baseUrl}/me`, {
      headers: { authorization: `Bearer ${bearerToken}` },
    });
    assert.equal(meRes.status, 200);
    const me = await meRes.json();
    assert.equal(me.user.role, 'super_admin');
    const cookie2 = signInRes.headers
      .getSetCookie()
      .map((c) => c.split(';')[0])
      .join('; ');
    const allowed = await fetch(`${baseUrl}/admin/roles`, { headers: { cookie: cookie2 } });
    assert.equal(allowed.status, 200);
    const { roles } = await allowed.json();
    assert.ok(roles.some((r) => r.name === 'super_admin'));
  },
  { timeout: 180000 },
);
