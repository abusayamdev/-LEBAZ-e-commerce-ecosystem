import Link from 'next/link';
import type { ReactNode } from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface AuthCardProps {
  title: string;
  subtitle: string;
  footerHref: string;
  footerLabel: string;
  footerHint: string;
  children: ReactNode;
}

/** Shared mobile-first auth card for sign-in/sign-up. */
export function AuthCard({
  title,
  subtitle,
  footerHref,
  footerLabel,
  footerHint,
  children,
}: AuthCardProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
      <Card className="gap-5 px-5 py-6 sm:px-6">
        <CardHeader className="px-0">
          <CardTitle className="text-xl font-semibold tracking-tight sm:text-2xl">
            {title}
          </CardTitle>
          <CardDescription className="mt-1">{subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="px-0">{children}</CardContent>
      </Card>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        {footerHint}{' '}
        <Link
          href={footerHref}
          className="min-h-11 inline-flex items-center font-medium text-primary underline-offset-4 hover:underline"
        >
          {footerLabel}
        </Link>
      </p>
    </div>
  );
}
