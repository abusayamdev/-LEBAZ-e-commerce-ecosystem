const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createAuth } = require('../dist/lib/auth.js');

test('better-auth factory is exported (adapter wiring is exercised in PROMPT-013)', () => {
  // Importing the compiled module proves better-auth + adapter load under
  // our CommonJS build. Instantiation needs a real MongoClient/Db and is
  // covered when DB wiring lands (PROMPT-009/013) — not faked here.
  assert.equal(typeof createAuth, 'function');
});
