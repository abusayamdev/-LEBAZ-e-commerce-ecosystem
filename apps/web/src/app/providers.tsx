'use client';

import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/**
 * Client providers boundary.
 * - TanStack Query: CLIENT-fetched server state only (account/orders).
 *   Public catalogue pages stay RSC/SSR-first (see WEB-ARCHITECTURE §9).
 * - Zustand (installed) is reserved for ephemeral UI state only and is
 *   intentionally not wired here — cart/money state is server-authoritative.
 */
export function Providers({ children }: { children: ReactNode }) {
  // Cache defaults (owner direction 2026-12-18: use cache more, safely):
  // - staleTime 30s: data treated fresh briefly -> far fewer refetches.
  // - gcTime 5m: unused query data kept for quick back-navigation.
  // - retry 1: one transient retry, no retry storms on 4xx (handled: TanStack
  //   does not retry 4xx by default behaviour for thrown ApiError? it retries
  //   all by default count — capped here at 1).
  // Per-query overrides win: catalogue 60s, product 30s, cart 10s,
  // account/orders/payments 0 (always fresh) — set at call sites in later prompts.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            gcTime: 5 * 60_000,
            retry: 1,
          },
        },
      }),
  );
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
