import { HomeCategories } from '@/components/home/home-categories';
import { HomeHero } from '@/components/home/home-hero';
import { HomeProducts } from '@/components/home/home-products';
import { HomeSearch } from '@/components/home/home-search';
import { getHomeCatalogue } from '@/lib/catalog';

/**
 * Mobile-first home (RSC; zero client JS beyond the navigation shell).
 * Sections: prominent search (mobile) -> hero placement -> category tiles ->
 * new arrivals. Public catalogue reads are cached (`use cache` + tags in
 * lib/catalog.ts); money/stock values are displayed exactly as returned.
 */
export default async function HomePage() {
  const { categories, products, catalogueAvailable } = await getHomeCatalogue();

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-10 pt-3 sm:space-y-8 sm:px-6 lg:space-y-10 lg:px-8 lg:pt-6">
      <HomeSearch />
      <HomeHero />
      <HomeCategories categories={categories} available={catalogueAvailable} />
      <HomeProducts products={products} available={catalogueAvailable} />
    </div>
  );
}
