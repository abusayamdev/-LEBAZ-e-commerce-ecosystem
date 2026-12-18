import { UnderConstruction } from '@/components/layout/under-construction';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata = { title: getDictionary(DEFAULT_LOCALE).account };

export default function AccountPage() {
  return <UnderConstruction title={getDictionary(DEFAULT_LOCALE).account} />;
}
