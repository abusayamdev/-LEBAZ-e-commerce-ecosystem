import type { Metadata } from 'next';

import { SignUpForm } from '@/components/auth/sign-up-form';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

export const metadata: Metadata = {
  title: getDictionary(DEFAULT_LOCALE).signUp,
};

export default function SignupPage() {
  return <SignUpForm />;
}
