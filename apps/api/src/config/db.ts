import mongoose from 'mongoose';

/**
 * MongoDB connection management (Mongoose).
 * - URI comes from validated env only; it is NEVER logged.
 * - Connect retries with bounded exponential backoff at startup.
 * - Replica-set deployments are required for transactions (see
 *   lib/transaction.ts) — standalone nodes make withTransaction fail loudly.
 */

export interface ConnectOptions {
  attempts?: number;
  baseDelayMs?: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Sanitized error label for logs (never the raw message, which may embed the URI). */
function errorLabel(err: unknown): string {
  if (err && typeof err === 'object') {
    const e = err as { name?: string; code?: string | number };
    return String(e.code ?? e.name ?? 'Error');
  }
  return 'Error';
}

export async function connectDatabase(
  uri: string,
  { attempts = 5, baseDelayMs = 500 }: ConnectOptions = {},
): Promise<typeof mongoose> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
      console.log(
        JSON.stringify({
          level: 'info',
          message: 'mongodb_connected',
          db: mongoose.connection.db?.databaseName ?? 'unknown',
          replicaSet: mongoose.connection.readyState === 1 ? 'connected' : 'unknown',
        }),
      );
      return mongoose;
    } catch (err) {
      lastError = err;
      console.error(
        JSON.stringify({
          level: 'error',
          message: 'mongodb_connect_failed',
          attempt,
          error: errorLabel(err),
        }),
      );
      if (attempt < attempts) {
        await sleep(baseDelayMs * 2 ** (attempt - 1));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('mongodb connection failed');
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
