import type { Locale } from './strings';

/**
 * Poisha -> BDT display string.
 * Money stays integer poisha internally (server-computed); this helper only
 * formats for display. Symbol/digit-grouping presentation is still OPEN
 * (OD-18 / OQ-05), so the choice is isolated here for a one-file change.
 */
export function formatBdt(poisha: number, locale: Locale): string {
  const taka = poisha / 100;
  const formatted = new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en-US', {
    minimumFractionDigits: Number.isInteger(taka) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(taka);
  return `৳${formatted}`;
}
