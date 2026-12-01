import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isTypingTarget, shortcutAction } from '@/lib/shortcuts';

test('g starts a sequence and the next key navigates', () => {
  assert.deepEqual(shortcutAction('g'), { type: 'pending' });
  assert.deepEqual(shortcutAction('d', true), { type: 'nav', href: '/dashboard' });
  assert.deepEqual(shortcutAction('w', true), { type: 'nav', href: '/my-work' });
  assert.deepEqual(shortcutAction('s', true), { type: 'nav', href: '/settings' });
});

test('a second key without g does nothing', () => {
  assert.equal(shortcutAction('d'), null);
  assert.equal(shortcutAction('x', true), null);
});

test('slash opens search and question mark opens help', () => {
  assert.deepEqual(shortcutAction('/'), { type: 'search' });
  assert.deepEqual(shortcutAction('?'), { type: 'help' });
});

test('typing fields are recognised so shortcuts stay off', () => {
  assert.equal(isTypingTarget({ tagName: 'INPUT' }), true);
  assert.equal(isTypingTarget({ tagName: 'TEXTAREA' }), true);
  assert.equal(isTypingTarget({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(isTypingTarget({ tagName: 'BUTTON' }), false);
  assert.equal(isTypingTarget(null), false);
});
