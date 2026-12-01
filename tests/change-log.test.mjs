import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diffChanges, formatChangeValue, summarizeChanges } from '@/lib/change-log';

test('formatChangeValue renders dates, statuses, arrays and empties', () => {
  assert.equal(formatChangeValue('dueDate', '2026-03-05T10:00:00.000Z'), '2026-03-05');
  assert.equal(formatChangeValue('dueDate', null), '');
  assert.equal(formatChangeValue('status', 'closed'), 'Closed');
  assert.equal(formatChangeValue('standards', ['b', 'a']), 'a, b');
  assert.equal(formatChangeValue('title', undefined), '');
});

test('formatChangeValue truncates long text', () => {
  assert.equal(formatChangeValue('description', 'x'.repeat(900)).length, 500);
});

test('diffChanges lists only fields whose displayed value changed', () => {
  const before = { title: 'Old', status: 'open', dueDate: null, standards: ['A'] };
  const after = { title: 'New', status: 'open', dueDate: new Date('2026-04-01T00:00:00Z'), standards: ['A'] };
  const changes = diffChanges(before, after);
  assert.deepEqual(
    changes.map((c) => c.field),
    ['title', 'dueDate'],
  );
  assert.deepEqual(changes[1], { field: 'dueDate', label: 'Due date', from: '', to: '2026-04-01' });
});

test('diffChanges ignores fields that are absent on both sides', () => {
  assert.deepEqual(diffChanges({}, {}), []);
});

test('summarizeChanges formats each change and fills empties', () => {
  assert.equal(summarizeChanges([]), 'No change');
  assert.equal(
    summarizeChanges([
      { label: 'Status', from: 'Open', to: 'Closed' },
      { label: 'Assignee', from: '', to: 'Ayesha' },
    ]),
    'Status: Open → Closed; Assignee: empty → Ayesha',
  );
});
