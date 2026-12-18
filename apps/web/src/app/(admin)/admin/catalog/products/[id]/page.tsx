import { Suspense } from 'react';
import type { Metadata } from 'next';

import { ProductVariants } from '@/components/admin/product-variants';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata: Metadata = {
  title: getDictionary(DEFAULT_LOCALE).adminProducts,
  robots: { index: false, follow: false },
};

type ProductDetailPageProps = { params: Promise<{ id: string }> };

export default function AdminProductDetailPage(props: ProductDetailPageProps) {
  return (
    <Suspense fallback={null}>
      <ProductDetailContent {...props} />
    </Suspense>
  );
}

async function ProductDetailContent({ params }: ProductDetailPageProps) {
  const { id } = await params;
  return <ProductVariants productId={id} />;
}
