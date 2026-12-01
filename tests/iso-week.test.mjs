import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isoWeekKey } from '@/lib/iso-week';

test('dates in the same ISO week share a key', () => {
  assert.equal(isoWeekKey(new Date('2026-11-23T12:00:00Z')), isoWeekKey(new Date('2026-11-29T12:00:00Z')));
});

test('a new week starts on Monday', () => {
  assert.notEqual(isoWeekKey(new Date('2026-11-29T12:00:00Z')), isoWeekKey(new Date('2026-11-30T12:00:00Z')));
});

test('year boundaries follow ISO rules', () => {
  // 2027-01-01 is a Friday, so it belongs to week 53 of 2026.
  assert.equal(isoWeekKey(new Date('2027-01-01T12:00:00Z')), '2026-W53');
  // 2026-12-31 is a Thursday, which is in week 53 of 2026 as well.
  assert.equal(isoWeekKey(new Date('2026-12-31T12:00:00Z')), '2026-W53');
});
