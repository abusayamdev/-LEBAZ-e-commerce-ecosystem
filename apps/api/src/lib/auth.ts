import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { bearer } from 'better-auth/plugins/bearer';

/**
 * Minimal structural client seam. Avoids importing `mongodb` types directly:
 * Mongoose bundles its own driver copy, and two driver type declarations
 * conflict structurally (separate private fields) even at the same version.
 */
export interface MongoClientLike {
  db: (name?: string) => unknown;
}

/**
 * Better Auth instance factory (AD-15, owner-approved 2026-12-18).
 *
 * Deliberately NOT instantiated/mounted yet: the MongoDB connection layer
 * lands in PROMPT-009 and endpoint wiring (mechanism, cookies, RBAC) in
 * PROMPT-013, after OD-07 sub-decisions (email/password vs OTP vs social,
 * session transport) are recorded. This factory only fixes the adapter
 * wiring: mongodbAdapter(client.db(), { client }) per official docs.
 */
export interface CreateAuthOptions {
  secret?: string;
  baseURL?: string;
  /** Web origins allowed to call auth endpoints (browser Origin check). Server passes CORS_ORIGINS. */
  trustedOrigins?: string[];
  /** Email/password is the implemented mechanism (owner-directed execution, AD-15). OTP/social remain OD-07 decisions. */
  emailAndPasswordEnabled?: boolean;
}

export function createAuth(client: MongoClientLike, options: CreateAuthOptions = {}) {
  const { emailAndPasswordEnabled = true } = options;
  return betterAuth({
    database: mongodbAdapter(client.db() as never, { client: client as never }),
    secret: options.secret,
    baseURL: options.baseURL,
    trustedOrigins: options.trustedOrigins,
    emailAndPassword: { enabled: emailAndPasswordEnabled },
    // Bearer transport (AD-22): converts an Authorization: Bearer token into
    // the request session cookie and exposes the fresh session token via the
    // `set-auth-token` response header so the web client can persist it in
    // localStorage. Cookie-based sign-up/session flows still work alongside it.
    plugins: [bearer()],
    // NOTE: do NOT disable session.cookieCache — sign-up session cookies
    // mismatch otherwise (verified empirically 2026-12-18). Role changes
    // take effect on next sign-in / cache expiry by default.
    user: {
      additionalFields: {
        // Client-settable at sign-up (AD-22: phone is required contact data).
        // `role` is server-managed ONLY (input: false) so clients cannot
        // self-promote — staff assign via admin ops.
        phone: { type: 'string', required: true, unique: true },
        locale: { type: 'string', required: false, defaultValue: 'bn' },
        role: { type: 'string', required: false, defaultValue: 'customer', input: false },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
