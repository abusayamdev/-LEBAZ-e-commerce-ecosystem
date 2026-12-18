import type { Metadata } from 'next';

import { AccountView } from '@/components/account/account-view';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata: Metadata = {
  title: getDictionary(DEFAULT_LOCALE).account,
};

export default function AccountPage() {
  return <AccountView />;
}
