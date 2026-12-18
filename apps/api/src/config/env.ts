import { z } from 'zod';

/**
 * Environment validation (Zod). Fail-fast at startup.
 * Values come from process.env / local .env via the deployment environment —
 * never hard-code secrets here and never log parsed values.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  // Optional until the database layer lands (PROMPT-009). Accept any
  // non-empty string here; Mongoose connection validates the format later.
  MONGODB_URI: z.string().min(1).optional(),
  // Comma-separated browser origins for CORS (comma list in env).
  CORS_ORIGINS: z.string().optional(),
  // Better Auth (AD-15). Secret required (>=32 chars) once auth endpoints are
  // mounted (PROMPT-013); optional in scaffold so health-only runs still boot.
  BETTER_AUTH_SECRET: z.string().min(32).optional(),
  BETTER_AUTH_URL: z.string().url().optional(),
});
const originSchema = z
  .string()
  .url()
  .refine((value) => {
    const parsed = new URL(value);
    return (
      ['http:', 'https:'].includes(parsed.protocol) &&
      parsed.origin === value &&
      !parsed.username &&
      !parsed.password
    );
  }, 'must be an HTTP(S) origin without a path or credentials');

export type Env = z.infer<typeof envSchema> & { corsOrigins: string[] };

let cached: Env | undefined;

/** Parse + validate env from `source` (defaults to process.env). Throws ZodError on invalid input. */
export function parseEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.parse(source);
  const corsOrigins = (parsed.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  for (const origin of corsOrigins) {
    const result = originSchema.safeParse(origin);
    if (!result.success) {
      throw new Error('CORS_ORIGINS must be a comma-separated list of HTTP(S) origins');
    }
  }
  return { ...parsed, corsOrigins };
}

/** Load + cache the process environment (call once at startup). */
export function loadEnv(): Env {
  if (!cached) {
    cached = parseEnv(process.env);
  }
  return cached;
}
