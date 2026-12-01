import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOC_CATEGORIES, DOC_TOPICS } from '@/lib/docs/index';

const BLOCK_TYPES = new Set(['p', 'list', 'steps', 'example', 'tip', 'warning']);

test('every topic id is unique', () => {
  const ids = DOC_TOPICS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate topic id');
});

test('every topic belongs to a known category', () => {
  const categories = new Set(DOC_CATEGORIES.map((c) => c.id));
  for (const topic of DOC_TOPICS) {
    assert.ok(categories.has(topic.category), `${topic.id} has unknown category ${topic.category}`);
  }
});

test('every category has at least one topic', () => {
  for (const category of DOC_CATEGORIES) {
    assert.ok(DOC_TOPICS.some((t) => t.category === category.id), `${category.id} is empty`);
  }
});

test('every topic is complete: title, summary, keywords and readable body', () => {
  for (const topic of DOC_TOPICS) {
    assert.ok(topic.title && topic.title.length <= 80, `${topic.id}: title missing or too long`);
    assert.ok(topic.summary && topic.summary.length <= 200, `${topic.id}: summary missing or too long`);
    assert.ok(Array.isArray(topic.keywords) && topic.keywords.length >= 3, `${topic.id}: needs at least 3 keywords`);
    assert.ok(Array.isArray(topic.body) && topic.body.length > 0, `${topic.id}: body is empty`);
    for (const block of topic.body) {
      assert.ok(BLOCK_TYPES.has(block.type), `${topic.id}: unknown block type ${block.type}`);
      if (block.type === 'list' || block.type === 'steps') {
        assert.ok(block.items.length > 0, `${topic.id}: empty ${block.type}`);
      }
      if (block.type === 'p' || block.type === 'tip' || block.type === 'warning' || block.type === 'example') {
        assert.ok(block.text && block.text.trim(), `${topic.id}: empty ${block.type}`);
      }
    }
  }
});

test('plain English: no topic uses words that are hard to read', () => {
  // A simple check so the documentation stays in plain words.
  const banned = /\b(utilize|leverage|facilitate|henceforth|pursuant)\b/i;
  for (const topic of DOC_TOPICS) {
    const text = JSON.stringify(topic.body);
    assert.doesNotMatch(text, banned, `${topic.id} uses a hard word`);
  }
});
