import type { Metadata } from 'next';

import { SignInForm } from '@/components/auth/sign-in-form';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata: Metadata = {
  title: getDictionary(DEFAULT_LOCALE).signIn,
};

export default function LoginPage() {
  return <SignInForm />;
}
