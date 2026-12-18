import Link from 'next/link';
import { AlertCircle, Search, ShoppingBag } from 'lucide-react';

import { ProductCard } from '@/components/home/product-card';
import type { CatalogListing as CatalogListingData } from '@/lib/catalog';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

interface CatalogListingProps {
  title: string;
  listing: CatalogListingData;
  basePath: string;
  searchTerm?: string;
  emptyTitle: string;
  emptyBody: string;
}

function localizedNumber(value: number): string {
  return new Intl.NumberFormat(DEFAULT_LOCALE === 'bn' ? 'bn-BD' : 'en-US').format(value);
}

export function CatalogListing({
  title,
  listing,
  basePath,
  searchTerm,
  emptyTitle,
  emptyBody,
}: CatalogListingProps) {
  const dict = getDictionary(DEFAULT_LOCALE);
  const pageCount = Math.max(1, Math.ceil(listing.totalItems / listing.pageSize));
  const firstItem = listing.totalItems === 0 ? 0 : (listing.page - 1) * listing.pageSize + 1;
  const lastItem = Math.min(listing.page * listing.pageSize, listing.totalItems);

  function pageHref(page: number) {
    const params = new URLSearchParams();
    if (searchTerm) params.set('q', searchTerm);
    params.set('page', String(page));
    return `${basePath}?${params.toString()}`;
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-10 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <div className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {dict.shop}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          {searchTerm ? (
            <p className="text-sm text-muted-foreground">
              {dict.searchFor}: <span className="font-medium text-foreground">{searchTerm}</span>
            </p>
          ) : (
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {dict.shopIntro}
            </p>
          )}
        </div>

        <form action="/search" method="get" role="search" className="max-w-xl">
          <label htmlFor="catalog-search" className="sr-only">
            {dict.searchLabel}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              name="q"
              type="search"
              defaultValue={searchTerm}
              maxLength={100}
              placeholder={dict.searchPlaceholder}
              className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </div>
        </form>
      </div>

      {listing.catalogueAvailable ? (
        <>
          <div className="flex items-center justify-between border-b border-border/70 pb-3 text-xs text-muted-foreground">
            <p>
              {localizedNumber(firstItem)}–{localizedNumber(lastItem)} /{' '}
              {localizedNumber(listing.totalItems)} {dict.resultCount}
            </p>
            {pageCount > 1 && (
              <p>
                {dict.pageOf} {localizedNumber(listing.page)} {dict.of} {localizedNumber(pageCount)}
              </p>
            )}
          </div>

          {listing.products.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {listing.products.map((product) => (
                <li key={product.id} className="min-w-0">
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-secondary/30 px-4 py-10 text-center">
              <span className="mb-3 grid size-11 place-items-center rounded-full bg-background text-muted-foreground shadow-xs">
                <ShoppingBag className="size-5" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-semibold">{emptyTitle}</h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">{emptyBody}</p>
              <Link
                href="/shop"
                className="mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {dict.exploreShop}
              </Link>
            </div>
          )}

          {pageCount > 1 && (
            <nav
              aria-label={dict.pagination}
              className="flex items-center justify-between gap-3 border-t border-border/70 pt-4"
            >
              {listing.page > 1 ? (
                <Link
                  href={pageHref(listing.page - 1)}
                  rel="prev"
                  className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {dict.previousPage}
                </Link>
              ) : (
                <span />
              )}
              {listing.page < pageCount && (
                <Link
                  href={pageHref(listing.page + 1)}
                  rel="next"
                  className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {dict.nextPage}
                </Link>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-secondary/30 px-4 py-10 text-center">
          <span className="mb-3 grid size-11 place-items-center rounded-full bg-background text-muted-foreground shadow-xs">
            <AlertCircle className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-sm font-semibold">{dict.loadErrorTitle}</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{dict.loadErrorBody}</p>
          <Link
            href={basePath}
            className="mt-4 inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {dict.searchAgain}
          </Link>
        </div>
      )}
    </div>
  );
}

export function EmptySearchPage() {
  const dict = getDictionary(DEFAULT_LOCALE);
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <span className="mb-4 grid size-14 place-items-center rounded-full bg-secondary text-muted-foreground">
        <Search className="size-6" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight">{dict.searchEmptyTitle}</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {dict.searchEmptyBody}
      </p>
      <Link
        href="/shop"
        className="mt-5 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {dict.exploreShop}
      </Link>
    </div>
  );
}

export function CatalogListingFallback() {
  const dict = getDictionary(DEFAULT_LOCALE);
  return (
    <div
      aria-busy="true"
      aria-label={dict.loadingCatalogue}
      className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-10 pt-6 sm:px-6 lg:px-8 lg:pt-10"
    >
      <span className="sr-only">{dict.loadingCatalogue}</span>
      <div className="h-8 w-48 animate-pulse rounded-md bg-secondary" />
      <div className="h-12 max-w-xl animate-pulse rounded-xl bg-secondary" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="overflow-hidden rounded-2xl border border-border/60">
            <div className="aspect-[4/5] animate-pulse bg-secondary" />
            <div className="space-y-2 p-3">
              <div className="h-3 w-2/3 animate-pulse rounded bg-secondary" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-secondary" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
