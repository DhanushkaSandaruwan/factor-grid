import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeStandards, MAX_STANDARDS_PER_ISSUE } from '@/lib/standards';

test('accepts an array or a comma-separated string', () => {
  assert.deepEqual(normalizeStandards(['ISO 9241-210', 'MIL-STD-1472']).standards, ['ISO 9241-210', 'MIL-STD-1472']);
  assert.deepEqual(normalizeStandards('ISO 9241-210, MIL-STD-1472').standards, ['ISO 9241-210', 'MIL-STD-1472']);
});

test('drops blanks, trims and collapses whitespace', () => {
  assert.deepEqual(normalizeStandards(['  ISO   9241  ', '', '   ']).standards, ['ISO 9241']);
});

test('removes case-insensitive duplicates and keeps the first spelling', () => {
  assert.deepEqual(normalizeStandards(['iso 9241', 'ISO 9241', 'Iso 9241']).standards, ['iso 9241']);
});

test('rejects too many standards', () => {
  const many = Array.from({ length: MAX_STANDARDS_PER_ISSUE + 1 }, (_, i) => `S${i}`);
  assert.ok(normalizeStandards(many).error);
});

test('rejects an overlong standard', () => {
  assert.ok(normalizeStandards(['x'.repeat(121)]).error);
});

test('non-list input gives an empty list', () => {
  assert.deepEqual(normalizeStandards(undefined).standards, []);
});
