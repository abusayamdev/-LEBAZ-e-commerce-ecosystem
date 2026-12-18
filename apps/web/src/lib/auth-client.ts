import { createAuthClient } from 'better-auth/react';

/**
 * Better Auth React client (AD-15) with Bearer + localStorage transport (AD-22).
 *
 * The auth server runs on the API origin. Web/API session transport is the
 * Better Auth Bearer token: the server exposes the fresh token via the
 * `set-auth-token` response header, and this client persists it in
 * `localStorage` (owner-selected) and sends it as `Authorization: Bearer …`
 * on every auth request.
 *
 * AD-22 scope limits (still OPEN): token lifetime/rotation/revocation, account
 * recovery, social/OTP, and XSS/token-theft hardening. localStorage is
 * script-readable; production security review is required before launch.
 */

export const BEARER_TOKEN_KEY = 'lebaz_bearer_token';

export function getBearerToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(BEARER_TOKEN_KEY);
}

export function setBearerToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(BEARER_TOKEN_KEY, token);
  else window.localStorage.removeItem(BEARER_TOKEN_KEY);
}

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000',
  fetchOptions: {
    // Attach the persisted Bearer token to every auth request.
    auth: {
      type: 'Bearer',
      token: () => getBearerToken() ?? '',
    },
    // Capture a freshly-issued session token after sign-in/sign-up.
    onSuccess: (ctx) => {
      const token = ctx.response.headers.get('set-auth-token');
      if (token) setBearerToken(token);
    },
  },
});

export const { signIn, signUp, useSession } = authClient;

/**
 * Sign out and clear the persisted Bearer token. The bearer plugin does not
 * re-issue a token on sign-out (session cookie max-age=0), so the client
 * clears localStorage explicitly here.
 */
export async function signOutUser(): Promise<void> {
  setBearerToken(null);
  await authClient.signOut();
}

/**
 * UX routing only (AD-23): exact roles `admin` and `super_admin` go to the
 * admin dashboard; everything else stays in the storefront. This grants no
 * permission — the backend enforces authorization per request.
 */
export function roleDestination(role: string | null | undefined): string {
  return role === 'admin' || role === 'super_admin' ? '/admin' : '/account';
}
