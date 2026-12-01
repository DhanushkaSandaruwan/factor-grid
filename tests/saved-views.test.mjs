import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSavedView, validateViewFilters } from '@/lib/saved-views';

test('a view needs a name and valid filters', () => {
  assert.equal(validateSavedView({ name: '  ', filters: {} }).ok, false);
  const ok = validateSavedView({ name: '  Open   safety ', filters: { status: 'open', type: 'safety' } });
  assert.deepEqual(ok, {
    ok: true,
    name: 'Open safety',
    filters: { status: 'open', type: 'safety', packageId: 'all' },
  });
});

test('unknown filter values are refused', () => {
  assert.equal(validateViewFilters({ status: 'maybe' }).ok, false);
  assert.equal(validateViewFilters({ type: 'other' }).ok, false);
  assert.equal(validateViewFilters({ packageId: 'not-an-id' }).ok, false);
  assert.equal(validateViewFilters({ packageId: '64b0c0ffee0000000000abcd' }).ok, true);
});

test('names have a length limit', () => {
  assert.equal(validateSavedView({ name: 'x'.repeat(61), filters: {} }).ok, false);
});
