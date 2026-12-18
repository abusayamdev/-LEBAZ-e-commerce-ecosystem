import 'dotenv/config';
import mongoose from 'mongoose';
import { loadEnv } from './config/env';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/db';
import { createAuth } from './lib/auth';
import { startAllocationExpiryJob } from './modules/orders/allocation-expiry.job';

/**
 * Process entrypoint: load .env (dotenv, local dev only — production uses
 * real environment/secret manager), validate env (fail fast), connect to
 * MongoDB when MONGODB_URI is set, then listen. Shutdown is graceful.
 */
async function main(): Promise<void> {
  let env: ReturnType<typeof loadEnv>;
  try {
    env = loadEnv();
  } catch (err) {
    const paths =
      err && typeof err === 'object' && 'issues' in err && Array.isArray(err.issues)
        ? err.issues.map((issue: { path?: unknown }) => String(issue.path ?? 'unknown')).join(', ')
        : 'unknown';
    console.error(
      JSON.stringify({ level: 'error', message: 'invalid_environment', fields: paths }),
    );
    process.exit(1);
  }

  if (env.MONGODB_URI) {
    try {
      await connectDatabase(env.MONGODB_URI);
    } catch {
      console.error(JSON.stringify({ level: 'error', message: 'mongodb_startup_failed' }));
      process.exit(1);
    }
  } else {
    console.log(
      JSON.stringify({ level: 'warn', message: 'mongodb_not_configured_health_only_mode' }),
    );
  }

  // Better Auth mounts only when both DB and secret are configured;
  // otherwise the API runs health-only (auth arrives with PROMPT-013 wiring).
  let auth: ReturnType<typeof createAuth> | undefined;
  if (env.MONGODB_URI && env.BETTER_AUTH_SECRET) {
    auth = createAuth(mongoose.connection.getClient(), {
      secret: env.BETTER_AUTH_SECRET,
      baseURL: env.BETTER_AUTH_URL ?? `http://localhost:${env.PORT}`,
      trustedOrigins: env.corsOrigins,
    });
  } else {
    console.log(JSON.stringify({ level: 'warn', message: 'auth_not_configured' }));
  }

  const stopAllocationExpiryJob = env.MONGODB_URI
    ? await startAllocationExpiryJob()
    : async () => undefined;
  const app = createApp({ auth, corsOrigins: env.corsOrigins });
  const server = app.listen(env.PORT, () => {
    console.log(
      JSON.stringify({
        level: 'info',
        message: 'lebaz-api listening',
        port: env.PORT,
        nodeEnv: env.NODE_ENV,
      }),
    );
  });

  const shutdown = (signal: string): void => {
    console.log(JSON.stringify({ level: 'info', message: 'shutdown_started', signal }));
    server.close(async () => {
      try {
        await stopAllocationExpiryJob();
        await disconnectDatabase();
      } finally {
        process.exit(0);
      }
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch(() => {
  console.error(JSON.stringify({ level: 'error', message: 'startup_failed' }));
  process.exit(1);
});
