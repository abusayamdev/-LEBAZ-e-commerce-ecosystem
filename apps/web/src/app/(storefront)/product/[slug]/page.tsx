import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ShoppingBag } from 'lucide-react';

import { HomeEmptyState } from '@/components/home/home-empty-state';
import { CatalogListingFallback } from '@/components/catalog/catalog-listing';
import { ProductDetailView } from '@/components/product/product-detail';
import { getProductDetailBySlug } from '@/lib/catalog';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata = { title: getDictionary(DEFAULT_LOCALE).productDetails };

type ProductPageProps = { params: Promise<{ slug: string }> };

export default function ProductPage(props: ProductPageProps) {
  return (
    <Suspense fallback={<CatalogListingFallback />}>
      <ProductPageContent {...props} />
    </Suspense>
  );
}

async function ProductPageContent({ params }: ProductPageProps) {
  const { slug } = await params;
  const result = await getProductDetailBySlug(slug);
  if (!result.product && result.catalogueAvailable) notFound();
  if (!result.product) {
    const dict = getDictionary(DEFAULT_LOCALE);
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 items-center px-4 py-10 sm:px-6">
        <div className="w-full">
          <HomeEmptyState
            icon={<ShoppingBag className="size-5" aria-hidden="true" />}
            title={dict.productUnavailable}
            body={dict.productUnavailableBody}
            actionHref="/shop"
            actionLabel={dict.exploreShop}
          />
        </div>
      </div>
    );
  }
  return <ProductDetailView product={result.product} />;
}
