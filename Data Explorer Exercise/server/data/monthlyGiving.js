/*
 * Backs GET /api/gifts/yearly (mirrors prod's `yearlyGiving` widget, but
 * shaped as a "this year vs. last year" comparison — two lines sharing a
 * rolling N-month axis, like the legacy dashboard widget it's replacing).
 *
 * Computed (not hardcoded) so the window always ends on the current month.
 * `monthsPerLine` comes from the request's `?period=` param (see
 * server/periods.js) — defaults to 12.
 */

// Relative weight by calendar month (Jan=0 .. Dec=11). Giving climbs through
// the fall and peaks in December (year-end giving season).
const SEASONAL_WEIGHT = [
  1.0, 0.95, 1.05, 1.0, 0.9, 0.85, 0.8, 0.85, 0.95, 1.1, 1.35, 1.8,
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function amountFor(date, isThisYear) {
  const seasonal = SEASONAL_WEIGHT[date.getMonth()];
  const trend = isThisYear ? 1.08 : 1.0; // this year runs ~8% ahead of last year
  return Math.round(42000 * seasonal * trend);
}

function buildYearlyGiving(monthsPerLine = 12) {
  const now = new Date();
  const rows = [];

  for (let monthsAgo = monthsPerLine - 1; monthsAgo >= 0; monthsAgo--) {
    const thisYearDate = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
    const lastYearDate = new Date(now.getFullYear() - 1, now.getMonth() - monthsAgo, 1);
    rows.push({
      month: MONTH_NAMES[thisYearDate.getMonth()],
      thisYear: amountFor(thisYearDate, true),
      lastYear: amountFor(lastYearDate, false),
    });
  }

  return rows;
}

module.exports = { buildYearlyGiving };
