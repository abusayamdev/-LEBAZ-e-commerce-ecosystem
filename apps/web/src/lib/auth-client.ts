import { createAuthClient } from 'better-auth/react';

/**
 * Better Auth React client (AD-15).
 * The auth server runs on the API origin; the client defaults to the
 * `/api/auth` base path there. No auth endpoints exist until the backend
 * mounts them (PROMPT-013) — this client is the ready-to-use seam.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000',
});

export const { signIn, signUp, signOut, useSession } = authClient;
