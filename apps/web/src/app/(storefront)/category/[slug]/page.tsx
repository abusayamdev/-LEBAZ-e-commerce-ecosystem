import { UnderConstruction } from '@/components/layout/under-construction';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export default function CategoryPage() {
  return <UnderConstruction title={getDictionary(DEFAULT_LOCALE).categories} />;
}
