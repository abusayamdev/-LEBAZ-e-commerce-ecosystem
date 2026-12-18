import { Search } from 'lucide-react';

import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

/**
 * Prominent home search bar (mobile-first, AliExpress-style).
 * Hidden on desktop because the top navbar already carries the search field.
 * Plain GET form -> /search?q=..., zero client JS.
 */
export function HomeSearch() {
  const dict = getDictionary(DEFAULT_LOCALE);

  return (
    <form action="/search" method="get" role="search" className="lg:hidden">
      <label htmlFor="home-search" className="sr-only">
        {dict.searchLabel}
      </label>
      <div className="flex h-12 items-center gap-2 rounded-full border border-border/80 bg-secondary/60 pl-4 pr-1.5 shadow-xs transition-colors focus-within:border-ring focus-within:bg-background focus-within:ring-2 focus-within:ring-ring/40">
        <Search className="size-[18px] shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          id="home-search"
          name="q"
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          placeholder={dict.searchPlaceholder}
          className="h-full min-w-0 flex-1 bg-transparent pr-1 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          aria-label={dict.searchSubmit}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Search className="size-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
