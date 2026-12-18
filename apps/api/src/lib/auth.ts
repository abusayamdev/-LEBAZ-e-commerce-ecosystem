import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import type { MongoClient } from 'mongodb';

/**
 * Better Auth instance factory (AD-15, owner-approved 2026-12-18).
 *
 * Deliberately NOT instantiated/mounted yet: the MongoDB connection layer
 * lands in PROMPT-009 and endpoint wiring (mechanism, cookies, RBAC) in
 * PROMPT-013, after OD-07 sub-decisions (email/password vs OTP vs social,
 * session transport) are recorded. This factory only fixes the adapter
 * wiring: mongodbAdapter(client.db(), { client }) per official docs.
 */
export function createAuth(client: MongoClient) {
  return betterAuth({
    database: mongodbAdapter(client.db(), { client }),
    // TODO(OD-07): enable the approved mechanism(s) here (emailAndPassword /
    // phone OTP plugin / social providers) — do not enable by assumption.
  });
}

export type Auth = ReturnType<typeof createAuth>;
