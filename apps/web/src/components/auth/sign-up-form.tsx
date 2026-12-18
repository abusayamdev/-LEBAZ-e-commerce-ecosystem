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

const BD_PHONE = /^\+8801[3-9]\d{8}$/;

const signUpSchema = z.object({
  name: z.string().trim().min(1, 'invalid_name'),
  email: z.string().trim().min(1, 'invalid_email').email('invalid_email'),
  phone: z.string().trim().regex(BD_PHONE, 'invalid_phone'),
  password: z.string().min(8, 'invalid_password'),
});

/** Create an account (name/email/phone/password per AD-22), then route by role. */
export function SignUpForm() {
  const dict = getDictionary(DEFAULT_LOCALE);
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const parsed = signUpSchema.safeParse({ name, email, phone, password });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError(issue?.path.includes('phone') ? dict.invalidPhone : dict.authError);
      return;
    }
    setSubmitting(true);
    try {
      // `phone`/`locale` are Better Auth user additionalFields defined on the
      // API side; the web client's generic type cannot infer them across the
      // package boundary, so the payload is cast to the signUp parameter type.
      const payload = {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        phone: parsed.data.phone,
        locale: DEFAULT_LOCALE,
      };
      const { data, error: signUpError } = await authClient.signUp.email(
        payload as Parameters<typeof authClient.signUp.email>[0],
      );
      if (signUpError || !data) {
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
      title={dict.signUpTitle}
      subtitle={dict.signUpSubtitle}
      footerHref="/login"
      footerLabel={dict.signInLink}
      footerHint={dict.haveAccount}
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field
          id="sign-up-name"
          label={dict.name}
          type="text"
          autoComplete="name"
          value={name}
          onChange={setName}
          placeholder={dict.namePlaceholder}
        />
        <Field
          id="sign-up-email"
          label={dict.email}
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder={dict.emailPlaceholder}
        />
        <Field
          id="sign-up-phone"
          label={dict.phone}
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={setPhone}
          placeholder={dict.phonePlaceholder}
        />
        <PasswordField
          id="sign-up-password"
          label={dict.password}
          autoComplete="new-password"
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
          {submitting ? dict.signingUp : dict.signUpButton}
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
