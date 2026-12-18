import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { CatalogListing, CatalogListingFallback } from '@/components/catalog/catalog-listing';
import { getCatalogListing, getPublishedCategoryBySlug } from '@/lib/catalog';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: getDictionary(DEFAULT_LOCALE).categories };

function parsePage(value: string | string[] | undefined): number {
  if (typeof value !== 'string' || !/^[1-9]\d{0,5}$/.test(value)) return 1;
  return Number(value);
}

export default function CategoryPage(props: CategoryPageProps) {
  return (
    <Suspense fallback={<CatalogListingFallback />}>
      <CategoryResults {...props} />
    </Suspense>
  );
}

async function CategoryResults({ params, searchParams }: CategoryPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const dict = getDictionary(DEFAULT_LOCALE);
  const result = await getPublishedCategoryBySlug(slug);
  if (!result.category && result.catalogueAvailable) notFound();
  const page = parsePage(query.page);
  const listing = result.category
    ? await getCatalogListing({
        categoryId: result.category.id,
        page,
        pageSize: 12,
      })
    : {
        products: [],
        totalItems: 0,
        page,
        pageSize: 12,
        catalogueAvailable: false,
      };

  return (
    <CatalogListing
      title={result.category?.name ?? dict.categories}
      listing={listing}
      basePath={result.category ? `/category/${encodeURIComponent(result.category.slug)}` : '/shop'}
      emptyTitle={dict.noCategoryProductsTitle}
      emptyBody={dict.noCategoryProductsBody}
    />
  );
}
