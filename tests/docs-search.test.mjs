import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchTopics, tokenize, bodyText } from '@/lib/docs/search';

const topics = [
  {
    id: 'a',
    title: 'Closing an issue',
    summary: 'How sign-off works.',
    keywords: ['close', 'sign-off'],
    body: [{ type: 'p', text: 'You need a typed name.' }],
  },
  {
    id: 'b',
    title: 'Inviting a member',
    summary: 'Add people to a project.',
    keywords: ['invite', 'team'],
    body: [{ type: 'list', items: ['Pick a role', 'Send the invite'] }],
  },
];

test('tokenize lowercases and drops punctuation', () => {
  assert.deepEqual(tokenize('Sign-off, NOW!'), ['sign', 'off', 'now']);
});

test('empty query returns every topic', () => {
  assert.equal(searchTopics(topics, '   ').length, 2);
});

test('title matches rank above body matches', () => {
  const results = searchTopics(topics, 'issue');
  assert.deepEqual(results.map((t) => t.id), ['a']);
});

test('every typed word must match', () => {
  assert.deepEqual(searchTopics(topics, 'invite typed').map((t) => t.id), []);
  assert.deepEqual(searchTopics(topics, 'invite role').map((t) => t.id), ['b']);
});

test('matches list items in the body', () => {
  assert.deepEqual(searchTopics(topics, 'role').map((t) => t.id), ['b']);
});

test('bodyText reads each block type', () => {
  const text = bodyText({
    body: [
      { type: 'example', title: 'Ex', text: 'one' },
      { type: 'steps', items: ['two'] },
      { type: 'warning', text: 'three' },
    ],
  });
  assert.equal(text, 'Ex one two three');
});
