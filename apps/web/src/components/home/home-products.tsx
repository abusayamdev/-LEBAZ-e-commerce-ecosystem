import Link from 'next/link';
import { ChevronRight, ShoppingBag } from 'lucide-react';

import { HomeEmptyState } from '@/components/home/home-empty-state';
import { ProductCard } from '@/components/home/product-card';
import type { HomeProduct } from '@/lib/catalog';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

/**
 * "New arrivals" — newest published products from the API
 * (GET /catalog/products is sorted createdAt desc). Bestsellers/collections
 * need an admin-curated rule (OQ-34) and are intentionally not faked here.
 */
export function HomeProducts({
  products,
  available,
}: {
  products: HomeProduct[];
  available: boolean;
}) {
  const dict = getDictionary(DEFAULT_LOCALE);

  return (
    <section aria-labelledby="home-products-title" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="home-products-title"
          className="text-[15px] font-semibold tracking-tight text-foreground sm:text-lg"
        >
          {dict.newArrivals}
        </h2>
        <Link
          href="/shop"
          className="inline-flex min-h-9 items-center gap-0.5 rounded-full text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {dict.viewAll}
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {products.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {products.map((product) => (
            <li key={product.id} className="min-w-0">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <HomeEmptyState
          icon={<ShoppingBag className="size-5" aria-hidden="true" />}
          title={available ? dict.productsEmptyTitle : dict.loadErrorTitle}
          body={available ? dict.productsEmptyBody : dict.loadErrorBody}
          actionHref="/shop"
          actionLabel={dict.exploreShop}
        />
      )}
    </section>
  );
}
