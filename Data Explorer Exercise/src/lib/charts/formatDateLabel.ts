/**
 * Formats raw API date-bucket values for display on a chart's category axis.
 *
 * The aggregate API returns each `dateInterval` bucket as a bare integer
 * keyed by the `AggregateGroupBy.alias` — no year context is included.
 *
 *   day      → 1..31      day of month
 *   week     → 1..53      ISO week of year
 *   month    → 1..12      month number
 *   quarter  → 1..4       quarter number
 *   year     → e.g. 2026  four-digit year
 *
 * Format rules (from product):
 *   day      → the raw number             e.g. `15`
 *   week     → Monday of that week as M/D e.g. `12/1`  (uses current year)
 *   month    → month name                 e.g. `January`
 *   quarter  → `Q1` | `Q2` | `Q3` | `Q4`
 *   year     → the year as a string       e.g. `2026`
 *
 * Week has no year context in the response so we anchor to the current year
 * when computing the Monday's date — best-effort given the API shape.
 */

export type DateInterval = 'day' | 'week' | 'month' | 'quarter' | 'year';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function toInteger(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.trunc(value);
  }
  if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) {
    return parseInt(value.trim(), 10);
  }
  return null;
}

/**
 * Monday (UTC) of ISO week `week` in `year`. Per ISO 8601, week 1 is the
 * week containing the first Thursday of the year (equivalently: the week
 * that contains January 4).
 */
function mondayOfIsoWeek(year: number, week: number): Date {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Dow = jan4.getUTCDay() || 7; // 1=Mon..7=Sun
  const week1Monday = new Date(jan4.getTime());
  week1Monday.setUTCDate(jan4.getUTCDate() - (jan4Dow - 1));
  const result = new Date(week1Monday.getTime());
  result.setUTCDate(week1Monday.getUTCDate() + (week - 1) * 7);
  return result;
}

/**
 * Apply the interval-specific format. Unparseable / out-of-range values
 * fall back to `String(value ?? '')` so the axis still shows something
 * instead of `Invalid Date`.
 */
export function formatDateLabel(
  value: unknown,
  interval: DateInterval
): string {
  const n = toInteger(value);
  if (n == null) return String(value ?? '');

  switch (interval) {
    case 'day':
      return String(n);
    case 'week': {
      const year = new Date().getUTCFullYear();
      const monday = mondayOfIsoWeek(year, n);
      return `${monday.getUTCMonth() + 1}/${monday.getUTCDate()}`;
    }
    case 'month':
      if (n < 1 || n > 12) return String(value ?? '');
      return MONTH_NAMES[n - 1];
    case 'quarter':
      if (n < 1 || n > 4) return String(value ?? '');
      return `Q${n}`;
    case 'year':
      return String(n);
    default:
      return String(value ?? '');
  }
}
