'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';

import { authClient, roleDestination } from '@/lib/auth-client';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthCard } from './auth-card';
import { PasswordField } from './password-field';

const signInSchema = z.object({
  email: z.string().trim().min(1, 'invalid_email').email('invalid_email'),
  password: z.string().min(1, 'invalid_password'),
});

/** Sign in with email/password, then route by role (AD-23 UX routing). */
export function SignInForm() {
  const dict = getDictionary(DEFAULT_LOCALE);
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(dict.authError);
      return;
    }
    setSubmitting(true);
    try {
      const { data, error: signInError } = await authClient.signIn.email(parsed.data);
      if (signInError || !data) {
        setError(dict.authError);
        return;
      }
      const role = (data.user as { role?: string | null } | undefined)?.role;
      router.push(roleDestination(role));
      router.refresh();
    } catch {
      setError(dict.authError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title={dict.signInTitle}
      subtitle={dict.signInSubtitle}
      footerHref="/signup"
      footerLabel={dict.createAccountLink}
      footerHint={dict.noAccount}
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field
          id="sign-in-email"
          label={dict.email}
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder={dict.emailPlaceholder}
        />
        <PasswordField
          id="sign-in-password"
          label={dict.password}
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          placeholder={dict.passwordPlaceholder}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={submitting} className="w-full" size="lg">
          {submitting ? dict.signingIn : dict.signInButton}
        </Button>
      </form>
    </AuthCard>
  );
}

function Field({
  id,
  label,
  type,
  autoComplete,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  type: string;
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <Input
        id={id}
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11"
      />
    </div>
  );
}
