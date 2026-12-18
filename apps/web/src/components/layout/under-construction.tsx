import Link from 'next/link';
import { ArrowLeft, ShoppingBag } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

/**
 * Honest placeholder for storefront routes that are not built yet.
 * No business copy is invented here — text comes from the dictionary.
 */
export function UnderConstruction({ title }: { title: string }) {
  const dict = getDictionary(DEFAULT_LOCALE);
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-secondary text-foreground">
        <ShoppingBag className="size-5" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        {dict.underConstructionBody}
      </p>
      <div className="mt-7 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <Button asChild size="lg" className="h-11 rounded-full px-6 sm:w-auto">
          <Link href="/">
            <ArrowLeft aria-hidden="true" />
            {dict.backHome}
          </Link>
        </Button>
      </div>
    </section>
  );
}
