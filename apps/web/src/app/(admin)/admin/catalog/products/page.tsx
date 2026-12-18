import type { Metadata } from 'next';

import { ProductsManage } from '@/components/admin/products-manage';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata: Metadata = {
  title: getDictionary(DEFAULT_LOCALE).adminProducts,
  robots: { index: false, follow: false },
};

export default function AdminProductsPage() {
  return <ProductsManage />;
}
