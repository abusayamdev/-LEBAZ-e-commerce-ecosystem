'use client';

import Link from 'next/link';
import { FolderTree, LogOut, Package, ShieldCheck, Tag } from 'lucide-react';

import { signOutUser, useSession } from '@/lib/auth-client';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';
import { Button } from '@/components/ui/button';

/**
 * Admin dashboard overview. UX-only role gating (AD-23): hides the dashboard
 * from non-admin roles for presentation, but grants no permission — every
 * admin API call is authorized server-side.
 */
export function AdminDashboard() {
  const dict = getDictionary(DEFAULT_LOCALE);
  const { data, isPending } = useSession();

  if (isPending) {
    return <p className="text-sm text-muted-foreground">{dict.loadingCatalogue}</p>;
  }

  const role = (data?.user as { role?: string | null } | undefined)?.role;
  const isAdmin = role === 'admin' || role === 'super_admin';

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-sm text-muted-foreground">{dict.accountGuestBody}</p>
        <Button asChild variant="secondary" size="lg">
          <Link href="/account">{dict.account}</Link>
        </Button>
      </div>
    );
  }

  const sections = [
    { href: '/admin/catalog/products', label: dict.adminProducts, icon: Package },
    { href: '/admin/catalog/categories', label: dict.adminCategories, icon: FolderTree },
    { href: '/admin/catalog/brands', label: dict.adminBrands, icon: Tag },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-muted-foreground">
        <ShieldCheck className="size-5" aria-hidden="true" />
        <span className="text-sm font-medium">{dict.adminDashboard}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-secondary/60"
          >
            <span className="grid size-10 place-items-center rounded-lg bg-secondary text-secondary-foreground">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="font-medium">{label}</span>
          </Link>
        ))}
      </div>

      <Button variant="outline" size="lg" onClick={() => void signOutUser()}>
        <LogOut className="size-4" aria-hidden="true" />
        {dict.signOut}
      </Button>
    </div>
  );
}
