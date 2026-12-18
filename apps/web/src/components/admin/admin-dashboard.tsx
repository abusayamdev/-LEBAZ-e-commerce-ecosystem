'use client';

import Link from 'next/link';
import { LogOut, ShieldCheck } from 'lucide-react';

import { signOutUser, useSession } from '@/lib/auth-client';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';
import { Button } from '@/components/ui/button';

/**
 * Admin dashboard placeholder. UX-only role gating (AD-23): this component
 * hides the dashboard from non-admin roles for presentation, but it grants no
 * permission — every admin API call is authorized server-side.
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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-muted-foreground">
        <ShieldCheck className="size-5" aria-hidden="true" />
        <span className="text-sm font-medium">{dict.adminDashboard}</span>
      </div>
      <p className="max-w-xl text-sm text-muted-foreground">{dict.adminDashboardBody}</p>
      <Button variant="outline" size="lg" onClick={() => void signOutUser()}>
        <LogOut className="size-4" aria-hidden="true" />
        {dict.signOut}
      </Button>
    </div>
  );
}
