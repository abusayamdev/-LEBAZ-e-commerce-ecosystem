import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

interface AuthCardProps {
  title: string;
  subtitle: string;
  footerHref: string;
  footerLabel: string;
  footerHint: string;
  children: ReactNode;
}

/**
 * Shared mobile-first auth shell for sign-in/sign-up.
 * - Desktop (≥1024px): split panel — brand image left, form right.
 * - Mobile/tablet: brand image as a top banner, form below.
 * The image is the owner-provided `/images/login_page_image.png`.
 */
export function AuthCard({
  title,
  subtitle,
  footerHref,
  footerLabel,
  footerHint,
  children,
}: AuthCardProps) {
  const dict = getDictionary(DEFAULT_LOCALE);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-lg lg:grid lg:min-h-[34rem] lg:grid-cols-2">
        {/* Brand image — banner on mobile/tablet, half-panel on desktop. */}
        <div className="relative h-48 sm:h-64 lg:h-auto">
          <Image
            src="/images/login_page_image.png"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent"
          />
          <p
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 p-5 text-sm font-semibold uppercase tracking-[0.3em] text-white/90 lg:p-8"
          >
            {dict.siteName}
          </p>
        </div>

        {/* Form */}
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>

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
