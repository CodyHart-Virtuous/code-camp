/*
 * The Data Explorer mock API.
 *
 * This is the "backend" for the exercise. You do NOT need to change anything
 * in here to complete the assignment — it's already finished. Five endpoints,
 * one per widget, each mirroring the real production widget it's named after
 * (see the README for the full table). Each also takes a `?period=` param
 * using the real API's `relative:<unit>:<offset>` date-filter convention —
 * pass the default shown in the README, or try a different one to see the
 * numbers actually change.
 *
 * It runs on http://localhost:3002. The Vite dev server (port 5173) forwards
 * anything starting with /api to here — see the `proxy` setting in
 * vite.config.ts. That's why the app can just call fetch('/api/...').
 */

const express = require('express');
const cors = require('cors');
const { buildYearlyGiving } = require('./data/monthlyGiving');
const { campaignGiving } = require('./data/campaignGiving');
const { channelGiving } = require('./data/channelGiving');
const { retentionBuckets } = require('./data/retentionBuckets');
const { givingOverview } = require('./data/givingOverview');
const { daysForPeriod, periodScale } = require('./periods');

const app = express();
const PORT = 3002;

app.use(cors());

// Small helper so the loading state is actually visible in class. Real APIs
// are never instant; this fakes ~300ms of network latency.
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Wraps rows in the same `{ success, data: { rows } }` envelope the real
// Data Explorer API responds with (`ApiResponse<AggregateResponseData>`).
function ok(res, rows) {
  res.json({ success: true, data: { rows } });
}

// Sorts a `{ ..., totalGiving }[]` list descending, scales it by the
// requested `?period=` (relative to the endpoint's default period), and
// slices to `?top=` (default 5).
function topByGiving(rows, req, defaultPeriod) {
  const top = Number.parseInt(req.query.top, 10);
  const limit = Number.isFinite(top) && top > 0 ? top : 5;
  const scale = periodScale(req.query.period, defaultPeriod);
  return [...rows]
    .sort((a, b) => b.totalGiving - a.totalGiving)
    .slice(0, limit)
    .map((row) => ({ ...row, totalGiving: Math.round(row.totalGiving * scale) }));
}

// GET /api/gifts/yearly?period=relative:years:-2 — mirrors prod's
// `yearlyGiving` widget, split into a this-year/last-year comparison.
app.get('/api/gifts/yearly', async (req, res) => {
  await delay(300);
  const defaultPeriod = 'relative:years:-2';
  const days = daysForPeriod(req.query.period) ?? daysForPeriod(defaultPeriod);
  const monthsPerLine = Math.min(24, Math.max(1, Math.round(days / 2 / 30)));
  ok(res, buildYearlyGiving(monthsPerLine));
});

// GET /api/gifts/by-campaign?top=5&period=relative:calendarYearStart:0 —
// mirrors prod's `givingByCampaign` widget (donut).
app.get('/api/gifts/by-campaign', async (req, res) => {
  await delay(300);
  ok(res, topByGiving(campaignGiving, req, 'relative:calendarYearStart:0'));
});

// GET /api/gifts/overview?period=relative:calendarYearStart:0 — mirrors
// prod's `givingOverview` widget (bigNumber).
app.get('/api/gifts/overview', async (req, res) => {
  await delay(300);
  const scale = periodScale(req.query.period, 'relative:calendarYearStart:0');
  ok(res, [
    {
      ...givingOverview,
      totalGiving: Math.round(givingOverview.totalGiving * scale),
      giftCount: Math.round(givingOverview.giftCount * scale),
      donorCount: Math.round(givingOverview.donorCount * scale),
      previousTotalGiving: Math.round(givingOverview.previousTotalGiving * scale),
      previousDonorCount: Math.round(givingOverview.previousDonorCount * scale),
    },
  ]);
});

// GET /api/contacts/retention?period=relative:months:-12 — mirrors prod's
// `donorRetention` widget (bar).
app.get('/api/contacts/retention', async (req, res) => {
  await delay(300);
  const scale = periodScale(req.query.period, 'relative:months:-12');
  ok(
    res,
    retentionBuckets.map((row) => ({
      ...row,
      contactCount: Math.round(row.contactCount * scale),
    }))
  );
});

// GET /api/gifts/by-channel?top=5&period=relative:calendarYearStart:0 —
// mirrors prod's `givingByChannel` widget (donut).
app.get('/api/gifts/by-channel', async (req, res) => {
  await delay(300);
  ok(res, topByGiving(channelGiving, req, 'relative:calendarYearStart:0'));
});

// DELETE on any of the 5 routes — backs each widget's "Remove" menu item.
// Doesn't actually delete anything from the seed data; just acknowledges.
function removed(req, res) {
  res.status(200).json({ success: true });
}

app.delete('/api/gifts/yearly', removed);
app.delete('/api/gifts/by-campaign', removed);
app.delete('/api/gifts/overview', removed);
app.delete('/api/contacts/retention', removed);
app.delete('/api/gifts/by-channel', removed);

app.listen(PORT, () => {
  console.log(`\n  Data Explorer mock API running at http://localhost:${PORT}`);
  console.log(`  Try it: http://localhost:${PORT}/api/gifts/yearly\n`);
});
