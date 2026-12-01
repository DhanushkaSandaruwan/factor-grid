import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  EmailError,
  isEmailConfigured,
  normalizeRecipients,
  readEmailConfig,
  sendEmail,
} from '@/lib/email';

const ENV_KEYS = ['RESEND_API_KEY', 'EMAIL_FROM', 'EMAIL_REPLY_TO'];
let saved;

beforeEach(() => {
  saved = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));
  for (const key of ENV_KEYS) delete process.env[key];
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

test('isEmailConfigured needs both an API key and a sender', () => {
  assert.equal(isEmailConfigured(), false);
  process.env.RESEND_API_KEY = 're_test';
  assert.equal(isEmailConfigured(), false);
  process.env.EMAIL_FROM = 'HFDIR <noreply@example.com>';
  assert.equal(isEmailConfigured(), true);
});

test('readEmailConfig trims values', () => {
  process.env.RESEND_API_KEY = '  re_test  ';
  process.env.EMAIL_FROM = ' a@example.com ';
  assert.deepEqual(readEmailConfig(), { apiKey: 're_test', from: 'a@example.com', replyTo: '' });
});

test('normalizeRecipients trims, dedupes and accepts a single string', () => {
  assert.deepEqual(normalizeRecipients(' a@example.com '), ['a@example.com']);
  assert.deepEqual(normalizeRecipients(['a@example.com', 'a@example.com', '', 'b@example.com']), [
    'a@example.com',
    'b@example.com',
  ]);
});

test('normalizeRecipients rejects empty and invalid addresses', () => {
  assert.throws(() => normalizeRecipients([]), { code: 'EMAIL_NO_RECIPIENT' });
  assert.throws(() => normalizeRecipients(['not-an-email']), { code: 'EMAIL_INVALID_ADDRESS' });
  assert.throws(() => normalizeRecipients(Array(51).fill('a@example.com').map((e, i) => `${i}${e}`)), {
    code: 'EMAIL_TOO_MANY_RECIPIENTS',
  });
});

test('sendEmail validates input before touching the network', async () => {
  process.env.RESEND_API_KEY = 're_test';
  process.env.EMAIL_FROM = 'noreply@example.com';

  await assert.rejects(sendEmail({ to: 'a@example.com', subject: '', text: 'x' }), {
    code: 'EMAIL_NO_SUBJECT',
  });
  await assert.rejects(sendEmail({ to: 'a@example.com', subject: 'Hi' }), {
    code: 'EMAIL_NO_BODY',
  });
  await assert.rejects(sendEmail({ to: 'bad', subject: 'Hi', text: 'x' }), {
    code: 'EMAIL_INVALID_ADDRESS',
  });
});

test('sendEmail reports a clear error when not configured', async () => {
  await assert.rejects(sendEmail({ to: 'a@example.com', subject: 'Hi', text: 'x' }), (error) => {
    assert.ok(error instanceof EmailError);
    assert.equal(error.code, 'EMAIL_NOT_CONFIGURED');
    return true;
  });
});
