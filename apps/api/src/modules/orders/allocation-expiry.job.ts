import { CheckoutConfigModel } from './checkout-config.model';
import { expireDuePrepaidReservations } from './allocation.service';

/**
 * Starts only when an explicit poll interval exists. Allocation transitions
 * use order-level CAS, so multiple API instances may safely run this sweep.
 * COD expiry is intentionally excluded pending its open expiry policy.
 */
export async function startAllocationExpiryJob(): Promise<() => Promise<void>> {
  const config = await CheckoutConfigModel.findOne({ key: 'checkout' })
    .select('allocationExpiryPollMs')
    .lean();
  const intervalMs = config?.allocationExpiryPollMs;
  if (!Number.isSafeInteger(intervalMs) || !intervalMs || intervalMs < 1) {
    console.warn(
      JSON.stringify({
        level: 'warn',
        message: 'allocation_expiry_job_disabled',
        reason: 'poll_interval_not_configured',
      }),
    );
    return async () => undefined;
  }

  let inFlight: Promise<void> | undefined;
  const timer = setInterval(() => {
    if (inFlight) return;
    inFlight = (async () => {
      try {
        const result = await expireDuePrepaidReservations();
        if (result.expired > 0) {
          console.info(
            JSON.stringify({
              level: 'info',
              message: 'prepaid_reservations_expired',
              count: result.expired,
            }),
          );
        }
      } catch (error) {
        console.error(
          JSON.stringify({
            level: 'error',
            message: 'allocation_expiry_job_failed',
            errorName: error instanceof Error ? error.name : 'UnknownError',
          }),
        );
      }
    })().finally(() => {
      inFlight = undefined;
    });
  }, intervalMs);
  timer.unref();
  return async () => {
    clearInterval(timer);
    await inFlight;
  };
}
