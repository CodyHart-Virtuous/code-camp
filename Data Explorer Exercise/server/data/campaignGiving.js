/*
 * Backs GET /api/gifts/by-campaign (mirrors prod's `givingByCampaign` widget:
 * top campaigns by dollars received, year to date).
 */

const campaignGiving = [
  { campaign: 'Spring Gala', totalGiving: 182000 },
  { campaign: 'Annual Fund', totalGiving: 154000 },
  { campaign: 'Capital Campaign', totalGiving: 121000 },
  { campaign: 'Giving Tuesday', totalGiving: 96000 },
  { campaign: 'Matching Gift Drive', totalGiving: 74000 },
  { campaign: 'Emergency Relief Fund', totalGiving: 58000 },
  { campaign: 'Legacy Society', totalGiving: 41000 },
  { campaign: 'Community Grants', totalGiving: 23000 },
];

module.exports = { campaignGiving };
