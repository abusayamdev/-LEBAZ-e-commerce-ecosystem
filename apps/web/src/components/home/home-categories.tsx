import Link from 'next/link';
import { ChevronRight, LayoutGrid } from 'lucide-react';

import { HomeEmptyState } from '@/components/home/home-empty-state';
import type { HomeCategory } from '@/lib/catalog';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

/**
 * Category tiles (mobile: 4-column grid, desktop: up to 8 columns).
 * Categories come from the public API; when none are published (OQ-06/07
 * opening catalogue still OPEN) an honest empty state is shown — no category
 * names are invented.
 */
export function HomeCategories({
  categories,
  available,
}: {
  categories: HomeCategory[];
  available: boolean;
}) {
  const dict = getDictionary(DEFAULT_LOCALE);

  return (
    <section aria-labelledby="home-categories-title" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="home-categories-title"
          className="text-[15px] font-semibold tracking-tight text-foreground sm:text-lg"
        >
          {dict.categories}
        </h2>
        <Link
          href="/shop"
          className="inline-flex min-h-9 items-center gap-0.5 rounded-full text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {dict.viewAll}
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {categories.length > 0 ? (
        <ul className="grid grid-cols-4 gap-x-2.5 gap-y-3 sm:grid-cols-6 lg:grid-cols-8 lg:gap-4">
          {categories.map((category) => (
            <li key={category.id} className="min-w-0">
              <Link
                href={`/category/${category.slug}`}
                className="group flex flex-col items-center gap-1.5 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="relative block aspect-square w-full overflow-hidden rounded-2xl border border-border/60 bg-secondary/70">
                  {category.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- remote media host (ImgBB PROPOSED/OQ-19) not configured in next.config; plain img keeps zero-JS/lazy loading
                    <img
                      src={category.imageUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="grid size-full place-items-center text-muted-foreground"
                    >
                      <span className="grid size-9 place-items-center rounded-full bg-background/80 text-sm font-semibold text-foreground shadow-xs">
                        {category.name.charAt(0)}
                      </span>
                    </span>
                  )}
                </span>
                <span className="line-clamp-1 w-full text-center text-[11px] font-medium leading-tight text-foreground/90 sm:text-xs">
                  {category.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <HomeEmptyState
          icon={<LayoutGrid className="size-5" aria-hidden="true" />}
          title={available ? dict.noCategories : dict.loadErrorTitle}
          body={available ? dict.categoriesEmptyBody : dict.loadErrorBody}
        />
      )}
    </section>
  );
}
