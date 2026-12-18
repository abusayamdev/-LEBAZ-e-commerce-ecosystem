import type { Metadata } from 'next';

import { CategoriesManage } from '@/components/admin/categories-manage';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata: Metadata = {
  title: getDictionary(DEFAULT_LOCALE).adminCategories,
  robots: { index: false, follow: false },
};

export default function AdminCategoriesPage() {
  return <CategoriesManage />;
}
