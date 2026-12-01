import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_EMAIL_PREFERENCES,
  EMAIL_PREFERENCES,
  isEmailCategoryEnabled,
  normalizeEmailPreferences,
  validateEmailPreferencesPatch,
} from '@/lib/email-preferences';

test('every optional email is on by default', () => {
  assert.deepEqual(Object.values(DEFAULT_EMAIL_PREFERENCES), EMAIL_PREFERENCES.map(() => true));
});

test('a profile with no saved preferences gets the defaults', () => {
  assert.deepEqual(normalizeEmailPreferences(undefined), DEFAULT_EMAIL_PREFERENCES);
});

test('saved switches are kept and missing ones fall back to on', () => {
  const prefs = normalizeEmailPreferences({ digest: false, mention: 'yes' });
  assert.equal(prefs.digest, false);
  assert.equal(prefs.mention, true, 'non-boolean values are ignored');
  assert.equal(prefs.reminders, true);
});

test('a switched-off category is not sent', () => {
  const prefs = { ...DEFAULT_EMAIL_PREFERENCES, reminders: false };
  assert.equal(isEmailCategoryEnabled(prefs, 'due_reminder'), false);
  assert.equal(isEmailCategoryEnabled(prefs, 'mention'), true);
});

test('status change and digest map to their switches', () => {
  const prefs = { ...DEFAULT_EMAIL_PREFERENCES, status: false, digest: false };
  assert.equal(isEmailCategoryEnabled(prefs, 'status_changed'), false);
  assert.equal(isEmailCategoryEnabled(prefs, 'weekly_digest'), false);
  assert.equal(isEmailCategoryEnabled(prefs, 'assigned'), true);
});

test('invitations and project deletion notices cannot be switched off', () => {
  const allOff = Object.fromEntries(Object.keys(DEFAULT_EMAIL_PREFERENCES).map((k) => [k, false]));
  assert.equal(isEmailCategoryEnabled(allOff, 'project_invitation'), true);
  assert.equal(isEmailCategoryEnabled(allOff, 'project_deleted'), true);
});

test('validation accepts known keys with true or false', () => {
  assert.deepEqual(validateEmailPreferencesPatch({ mention: false }), { ok: true, values: { mention: false } });
});

test('validation rejects unknown keys, non-boolean values and empty updates', () => {
  assert.equal(validateEmailPreferencesPatch({ invitations: false }).ok, false);
  assert.equal(validateEmailPreferencesPatch({ mention: 'off' }).ok, false);
  assert.equal(validateEmailPreferencesPatch({}).ok, false);
  assert.equal(validateEmailPreferencesPatch(['mention']).ok, false);
});
