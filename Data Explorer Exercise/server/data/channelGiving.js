/*
 * Backs GET /api/gifts/by-channel (mirrors prod's `givingByChannel` widget).
 * Prod's real widget is `usesMock: true` — these are its exact mock values.
 */

const channelGiving = [
  { channel: 'Online Giving', totalGiving: 482000 },
  { channel: 'Direct Mail', totalGiving: 318000 },
  { channel: 'Major Gift', totalGiving: 245000 },
  { channel: 'Event', totalGiving: 132000 },
  { channel: 'Recurring', totalGiving: 98000 },
];

module.exports = { channelGiving };
