import type { Metadata } from 'next';

import { BrandsManage } from '@/components/admin/brands-manage';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata: Metadata = {
  title: getDictionary(DEFAULT_LOCALE).adminBrands,
  robots: { index: false, follow: false },
};

export default function AdminBrandsPage() {
  return <BrandsManage />;
}
