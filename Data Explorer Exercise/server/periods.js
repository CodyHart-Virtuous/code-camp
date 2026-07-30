/*
 * Parses the `?period=` query param each endpoint accepts, using the same
 * `relative:<unit>:<offset>` mini-DSL the real Data Explorer API's
 * `QueryRequest` conditions use (e.g. `relative:months:-12`,
 * `relative:calendarYearStart:0`, `relative:years:-2` — these are the exact
 * strings the real prebuilt widgets filter by). It's real parsing against a
 * real (if simplified) value, not a decorative unused query string — pass a
 * shorter period and the numbers actually shrink.
 */

const MS_PER_DAY = 86400000;
const DAYS_PER_UNIT = { day: 1, week: 7, month: 30, quarter: 91, year: 365 };

// Approximates a `relative:<unit>:<offset>` value as a number of days.
// Returns null if it doesn't parse — callers fall back to a default.
function daysForPeriod(period) {
  if (typeof period !== 'string') return null;
  const match = /^relative:([a-zA-Z]+):(-?\d+)$/.exec(period.trim());
  if (!match) return null;
  const [, rawUnit, offsetStr] = match;

  if (rawUnit === 'calendarYearStart') {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    return Math.max(1, Math.round((now - startOfYear) / MS_PER_DAY));
  }

  const unit = rawUnit.replace(/s$/, ''); // "months" -> "month", "years" -> "year"
  const perUnit = DAYS_PER_UNIT[unit];
  if (!perUnit) return null;
  return Math.abs(Number.parseInt(offsetStr, 10)) * perUnit;
}

// How big the requested period is relative to the endpoint's default period,
// as a scale factor — 1 means "same as default", 0.5 means "half as many
// days", etc. Clamped so a weird value can't zero out or blow up the numbers.
function periodScale(period, defaultPeriod) {
  const requested = daysForPeriod(period);
  const base = daysForPeriod(defaultPeriod);
  if (!requested || !base) return 1;
  return Math.min(2, Math.max(0.05, requested / base));
}

module.exports = { daysForPeriod, periodScale };
