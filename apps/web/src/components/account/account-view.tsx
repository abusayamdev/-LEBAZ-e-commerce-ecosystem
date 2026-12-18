'use client';

import Link from 'next/link';
import { LogOut, ShieldCheck, User } from 'lucide-react';

import { signOutUser, useSession } from '@/lib/auth-client';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';
import { Button } from '@/components/ui/button';

/** Account overview: sign-in prompt for guests, basic profile + sign-out for users. */
export function AccountView() {
  const dict = getDictionary(DEFAULT_LOCALE);
  const { data, isPending } = useSession();

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6">
        <p className="text-center text-sm text-muted-foreground">{dict.loadingCatalogue}</p>
      </div>
    );
  }

  const user = data?.user;
  if (!user) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <User className="mb-3 size-10 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-semibold">{dict.accountGuestTitle}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{dict.accountGuestBody}</p>
        <Button asChild className="mt-5 w-full" size="lg">
          <Link href="/login">{dict.signIn}</Link>
        </Button>
        <p className="mt-3 text-sm text-muted-foreground">
          {dict.noAccount}{' '}
          <Link
            href="/signup"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {dict.createAccountLink}
          </Link>
        </p>
      </div>
    );
  }

  const role = (user as { role?: string | null }).role;
  const isAdmin = role === 'admin' || role === 'super_admin';

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">{dict.account}</h1>
      <div className="mt-4 space-y-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">{dict.signedInAs}</p>
          <p className="mt-1 font-medium">{user.name}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
        {isAdmin && (
          <Button asChild variant="secondary" className="w-full" size="lg">
            <Link href="/admin">
              <ShieldCheck className="size-4" aria-hidden="true" />
              {dict.goToDashboard}
            </Link>
          </Button>
        )}
        <Button variant="outline" className="w-full" size="lg" onClick={() => void signOutUser()}>
          <LogOut className="size-4" aria-hidden="true" />
          {dict.signOut}
        </Button>
      </div>
    </div>
  );
}
