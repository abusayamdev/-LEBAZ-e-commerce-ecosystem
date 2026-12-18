import { Suspense } from 'react';

import { CatalogListing, CatalogListingFallback } from '@/components/catalog/catalog-listing';
import { getCatalogListing } from '@/lib/catalog';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata = { title: getDictionary(DEFAULT_LOCALE).shop };

type ShopPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function parsePage(value: string | string[] | undefined): number {
  if (typeof value !== 'string' || !/^[1-9]\d{0,5}$/.test(value)) return 1;
  return Number(value);
}

export default function ShopPage({ searchParams }: ShopPageProps) {
  return (
    <Suspense fallback={<CatalogListingFallback />}>
      <ShopResults searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopResults({ searchParams }: ShopPageProps) {
  const query = await searchParams;
  const listing = await getCatalogListing({
    page: parsePage(query.page),
    pageSize: 12,
  });
  const dict = getDictionary(DEFAULT_LOCALE);

  return (
    <CatalogListing
      title={dict.allProducts}
      listing={listing}
      basePath="/shop"
      emptyTitle={dict.productsEmptyTitle}
      emptyBody={dict.productsEmptyBody}
    />
  );
}
