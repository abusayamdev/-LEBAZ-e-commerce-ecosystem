import mongoose, { type ClientSession } from 'mongoose';

/**
 * Multi-document transaction helper (replica set required).
 *
 * Rules encoded here (see docs/04-database/DATABASE-REVIEW-REPORT.md DB-09):
 * - Whole-transaction retry with bounded attempts on transient conflicts.
 * - Callers must apply updates in sorted-id order (sortedUniqueIds) to
 *   avoid deadlocks between concurrent multi-document transactions.
 */

export type TransactionWork<T> = (session: ClientSession) => Promise<T>;

function isTransientTransactionError(err: unknown): boolean {
  if (err && typeof err === 'object') {
    const e = err as {
      code?: number | string;
      codeName?: string;
      hasErrorLabel?: (label: string) => boolean;
      errorLabels?: string[];
    };
    if (typeof e.hasErrorLabel === 'function' && e.hasErrorLabel('TransientTransactionError')) {
      return true;
    }
    if (Array.isArray(e.errorLabels) && e.errorLabels.includes('TransientTransactionError')) {
      return true;
    }
    if (e.code === 112 || e.codeName === 'WriteConflict') {
      return true;
    }
  }
  return false;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Deduplicate + sort ids so every transaction touches docs in one global order. */
export function sortedUniqueIds(ids: Iterable<string>): string[] {
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b));
}

/**
 * Run `work` inside a multi-document transaction.
 * Retries the WHOLE transaction on transient conflicts (safe: work must be
 * side-effect-free outside the transaction — no external writes inside).
 */
export async function withTransaction<T>(
  work: TransactionWork<T>,
  { maxAttempts = 3 }: { maxAttempts?: number } = {},
): Promise<T> {
  let attempt = 0;
  for (;;) {
    attempt++;
    const session = await mongoose.startSession();
    try {
      let result: T | undefined;
      await session.withTransaction(
        async () => {
          result = await work(session);
        },
        { readPreference: 'primary', writeConcern: { w: 'majority' } },
      );
      return result as T;
    } catch (err) {
      if (!isTransientTransactionError(err) || attempt >= maxAttempts) {
        throw err;
      }
      await sleep(50 * attempt);
    } finally {
      await session.endSession();
    }
  }
}
