import 'dotenv/config';
import mongoose from 'mongoose';

import { connectDatabase, disconnectDatabase } from '../config/db';
import { RoleModel } from '../modules/identity/role.model';

/**
 * Bootstrap seed for RBAC roles.
 *
 * AD-24 (owner-approved 2026-12-18): `admin` and `super_admin` hold the
 * catalogue permissions `catalog:read` + `catalog:manage`. No other permission
 * code or role is seeded here — the rest of the matrix remains OPEN (OD-14).
 *
 * Usage (after `npm run build`):
 *   node dist/seed/seed-roles.js                          # upsert the 3 roles
 *   node dist/seed/seed-roles.js promote <email> <role>   # set a user's role
 *       e.g. node dist/seed/seed-roles.js promote you@x.com super_admin
 */
const ROLES = [
  {
    name: 'customer',
    displayNameBn: 'গ্রাহক',
    displayNameEn: 'Customer',
    permissions: [],
    isSystem: true,
  },
  {
    name: 'admin',
    displayNameBn: 'অ্যাডমিন',
    displayNameEn: 'Admin',
    permissions: ['catalog:read', 'catalog:manage'],
    isSystem: true,
  },
  {
    name: 'super_admin',
    displayNameBn: 'সুপার অ্যাডমিন',
    displayNameEn: 'Super Admin',
    permissions: ['catalog:read', 'catalog:manage'],
    isSystem: true,
  },
];

async function seedRoles(): Promise<void> {
  // Re-running overwrites permissions to the AD-24 set; this is a bootstrap
  // seed — later role edits go through the (not-yet-built) roles admin UI.
  for (const role of ROLES) {
    await RoleModel.updateOne(
      { name: role.name },
      { $set: { ...role, status: 'active' } },
      { upsert: true },
    );
  }
  console.log(
    JSON.stringify({ level: 'info', message: 'roles_seeded', roles: ROLES.map((r) => r.name) }),
  );
}

async function promote(email: string, role: string): Promise<void> {
  const allowed = new Set(['customer', 'admin', 'super_admin']);
  if (!allowed.has(role)) {
    console.error(JSON.stringify({ level: 'error', message: 'invalid_role', role }));
    process.exit(1);
  }
  // Better Auth stores additional fields (incl. `role`) in its `user` adapter
  // collection; `role` is `input:false` so it can only change server-side.
  const db = mongoose.connection.db;
  if (!db) {
    console.error(JSON.stringify({ level: 'error', message: 'db_not_ready' }));
    process.exit(1);
  }
  const result = await db.collection('user').updateOne({ email }, { $set: { role } });
  if (result.matchedCount === 0) {
    console.error(JSON.stringify({ level: 'error', message: 'user_not_found', email }));
    process.exit(1);
  }
  console.log(JSON.stringify({ level: 'info', message: 'role_promoted', email, role }));
}

async function main(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error(JSON.stringify({ level: 'error', message: 'MONGODB_URI_not_set' }));
    process.exit(1);
  }
  await connectDatabase(uri);
  try {
    const [command, ...args] = process.argv.slice(2);
    if (command === 'promote') {
      const [email, role] = args;
      if (!email || !role) {
        console.error('usage: seed-roles.js promote <email> <role>');
        process.exit(1);
      }
      await promote(email, role);
    } else {
      await seedRoles();
    }
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error(
    JSON.stringify({ level: 'error', message: 'seed_failed', error: String(err?.message ?? err) }),
  );
  process.exit(1);
});
