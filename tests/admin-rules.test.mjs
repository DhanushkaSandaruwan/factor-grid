import { test } from 'node:test';
import assert from 'node:assert/strict';
import { earliestProfileUserId } from '@/lib/admin-rules';

test('the earliest profile is the administrator', () => {
  const profiles = [
    { clerkUserId: 'user_b', createdAt: '2026-10-12T00:00:00Z' },
    { clerkUserId: 'user_a', createdAt: '2026-10-09T10:49:49Z' },
  ];
  assert.equal(earliestProfileUserId(profiles), 'user_a');
});

test('no profiles means no administrator', () => {
  assert.equal(earliestProfileUserId([]), null);
  assert.equal(earliestProfileUserId(undefined), null);
});

test('profiles with bad dates are ignored', () => {
  const profiles = [
    { clerkUserId: 'bad', createdAt: 'not a date' },
    { clerkUserId: 'good', createdAt: '2026-01-01T00:00:00Z' },
  ];
  assert.equal(earliestProfileUserId(profiles), 'good');
});
