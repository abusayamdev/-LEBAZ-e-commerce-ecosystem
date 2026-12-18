import type { Metadata } from 'next';

import { ProductForm } from '@/components/admin/product-form';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata: Metadata = {
  title: getDictionary(DEFAULT_LOCALE).createProduct,
  robots: { index: false, follow: false },
};

export default function AdminNewProductPage() {
  return <ProductForm />;
}
