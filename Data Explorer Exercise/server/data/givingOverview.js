/*
 * Backs GET /api/gifts/overview (mirrors prod's `givingOverview` widget).
 * Prod's real widget is `usesMock: true` — this is its exact mock row.
 */

const givingOverview = {
  totalGiving: 4820000,
  giftCount: 12480,
  donorCount: 3920,
  previousTotalGiving: 4310000,
  previousDonorCount: 3680,
  deltaLabel: 'vs prior calendar year',
};

module.exports = { givingOverview };
