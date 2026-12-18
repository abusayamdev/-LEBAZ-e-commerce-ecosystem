import Link from 'next/link';
import { Suspense, type ReactNode } from 'react';

import { AdminNav } from '@/components/admin/admin-nav';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

/**
 * Admin shell (separate from the storefront navbar). Desktop-oriented per
 * WEB-ARCHITECTURE; catalogue management is the first module. This layout
 * grants no permission — the API enforces RBAC per request.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  const dict = getDictionary(DEFAULT_LOCALE);
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/admin" className="inline-flex items-center gap-2 font-semibold">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-base font-bold leading-none text-primary-foreground">
              {dict.siteName.charAt(0)}
            </span>
            <span className="text-sm font-semibold uppercase tracking-[0.2em]">
              {dict.adminDashboard}
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            {dict.backToStore}
          </Link>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <aside className="lg:w-52 lg:shrink-0">
          <Suspense fallback={null}>
            <AdminNav />
          </Suspense>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
