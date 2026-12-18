import Link from 'next/link';
import { ArrowRight, Truck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

/**
 * Home hero placement. Campaign/banner content is admin-configurable later
 * (OQ-34, banners API not built yet) — current copy is neutral brand copy from
 * the dictionary; no offer/discount claim is made.
 */
export function HomeHero() {
  const dict = getDictionary(DEFAULT_LOCALE);

  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative overflow-hidden rounded-3xl bg-primary px-5 py-8 text-primary-foreground sm:px-8 sm:py-11 lg:px-12 lg:py-14"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-16 -top-20 size-64 rounded-full bg-white/10 blur-2xl sm:size-80" />
        <div className="absolute -bottom-24 -left-10 size-56 rounded-full bg-white/[0.07] blur-2xl" />
        <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 lg:block">
          <div className="grid size-40 place-items-center rounded-[2rem] border border-white/15 bg-white/[0.06]">
            <span className="text-6xl font-semibold uppercase tracking-[0.2em] text-white/90">
              L
            </span>
          </div>
        </div>
      </div>

      <div className="relative max-w-xl">
        <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-primary-foreground/90">
          {dict.siteName}
        </span>
        <h1
          id="home-hero-title"
          className="mt-4 text-[1.7rem] font-semibold leading-[1.2] tracking-tight sm:text-4xl lg:text-5xl"
        >
          {dict.heroTitle}
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-primary-foreground/75 sm:text-base">
          {dict.underConstructionBody}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Button
            asChild
            size="lg"
            className="h-11 rounded-full bg-background px-6 text-[0.9rem] text-foreground hover:bg-background/90"
          >
            <Link href="/shop">
              {dict.exploreShop}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="h-11 rounded-full px-5 text-[0.9rem] text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
          >
            <Link href="/track">
              <Truck aria-hidden="true" />
              {dict.trackOrder}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
