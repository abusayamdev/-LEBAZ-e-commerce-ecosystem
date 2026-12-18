import { loadEnv } from './config/env';
import { createApp } from './app';

/**
 * Process entrypoint: validate env (fail fast), then listen.
 * On invalid env we log only issue paths (never values/secrets) and exit 1.
 */
let env: ReturnType<typeof loadEnv>;
try {
  env = loadEnv();
} catch (err) {
  const paths =
    err && typeof err === 'object' && 'issues' in err && Array.isArray(err.issues)
      ? err.issues.map((issue: { path?: unknown }) => String(issue.path ?? 'unknown')).join(', ')
      : 'unknown';
  console.error(JSON.stringify({ level: 'error', message: 'invalid_environment', fields: paths }));
  process.exit(1);
}

const app = createApp();
app.listen(env.PORT, () => {
  console.log(
    JSON.stringify({
      level: 'info',
      message: 'lebaz-api listening',
      port: env.PORT,
      nodeEnv: env.NODE_ENV,
    }),
  );
});
