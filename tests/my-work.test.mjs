import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupMyWork } from '@/lib/my-work';
import { findSimilarTitles } from '@/lib/duplicates';

const now = new Date('2026-12-10T12:00:00Z');
const issue = (id, status, dueDate) => ({ _id: id, issueId: id, status, dueDate });

test('my work groups open issues by urgency and counts closed ones', () => {
  const groups = groupMyWork(
    [
      issue('late', 'open', '2026-12-08T00:00:00Z'),
      issue('soon', 'open', '2026-12-14T00:00:00Z'),
      issue('none', 'open', null),
      issue('far', 'open', '2027-02-01T00:00:00Z'),
      issue('done', 'closed', '2026-12-01T00:00:00Z'),
    ],
    now,
  );
  assert.deepEqual(groups.overdue.map((i) => i._id), ['late']);
  assert.deepEqual(groups.dueSoon.map((i) => i._id), ['soon']);
  assert.deepEqual(groups.later.map((i) => i._id), ['far', 'none']);
  assert.equal(groups.closedCount, 1);
});

test('an issue due today is due soon, not overdue', () => {
  const groups = groupMyWork([issue('today', 'open', '2026-12-10T00:00:00Z')], now);
  assert.deepEqual(groups.dueSoon.map((i) => i._id), ['today']);
  assert.equal(groups.overdue.length, 0);
});

const existing = [
  { issueId: 'HF-001', title: 'Button label too small on phone' },
  { issueId: 'HF-002', title: 'Alarm colour unclear' },
  { issueId: 'HF-003', title: 'Small button touch target' },
];

test('similar titles are found, best match first', () => {
  const matches = findSimilarTitles('Button too small', existing);
  assert.deepEqual(matches.map((m) => m.issueId), ['HF-001', 'HF-003']);
});

test('unrelated titles and single shared words are not flagged', () => {
  assert.deepEqual(findSimilarTitles('Alarm colour unclear', existing).map((m) => m.issueId), ['HF-002']);
  assert.deepEqual(findSimilarTitles('Font size', existing), []);
  assert.deepEqual(findSimilarTitles('Button', existing), []);
});
