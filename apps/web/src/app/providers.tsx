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
  const [queryClient] = useState(() => new QueryClient());
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
