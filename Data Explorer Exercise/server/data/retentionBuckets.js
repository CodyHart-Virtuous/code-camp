/*
 * Backs GET /api/contacts/retention (mirrors prod's `donorRetention` widget:
 * contacts added in the last 12 months, bucketed by lifetime gift count).
 */

const retentionBuckets = [
  { giftCountBucket: 'New Contacts', contactCount: 6600 },
  { giftCountBucket: 'First-time givers', contactCount: 4920 },
  { giftCountBucket: 'Retained', contactCount: 310 },
];

module.exports = { retentionBuckets };
