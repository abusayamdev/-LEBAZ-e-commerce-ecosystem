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
  // Media hosting (AD-25: ImgBB). Server-side only — never exposed to clients.
  // Optional at boot so health-only runs work; uploads fail closed (503) without it.
  IMGBB_API_KEY: z.string().min(1).optional(),
});

export type Env = z.infer<typeof envSchema> & { corsOrigins: string[] };

let cached: Env | undefined;

/** Parse + validate env from `source` (defaults to process.env). Throws ZodError on invalid input. */
export function parseEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.parse(source);
  const corsOrigins = (parsed.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return { ...parsed, corsOrigins };
}

/** Load + cache the process environment (call once at startup). */
export function loadEnv(): Env {
  if (!cached) {
    cached = parseEnv(process.env);
  }
  return cached;
}
