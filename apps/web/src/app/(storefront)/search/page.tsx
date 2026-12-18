import { Suspense } from 'react';

import {
  CatalogListing,
  CatalogListingFallback,
  EmptySearchPage,
} from '@/components/catalog/catalog-listing';
import { getCatalogListing } from '@/lib/catalog';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata = { title: getDictionary(DEFAULT_LOCALE).search };

type SearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function parsePage(value: string | string[] | undefined): number {
  if (typeof value !== 'string' || !/^[1-9]\d{0,5}$/.test(value)) return 1;
  return Number(value);
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <Suspense fallback={<CatalogListingFallback />}>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchResults({ searchParams }: SearchPageProps) {
  const query = await searchParams;
  const searchTerm =
    typeof query.q === 'string' ? query.q.trim().replace(/\s+/g, ' ').slice(0, 100) : '';
  if (!searchTerm) return <EmptySearchPage />;

  const listing = await getCatalogListing({
    search: searchTerm,
    page: parsePage(query.page),
    pageSize: 12,
  });
  const dict = getDictionary(DEFAULT_LOCALE);

  return (
    <CatalogListing
      title={dict.searchResults}
      listing={listing}
      basePath="/search"
      searchTerm={searchTerm}
      emptyTitle={dict.noSearchResultsTitle}
      emptyBody={dict.noSearchResultsBody}
    />
  );
}
