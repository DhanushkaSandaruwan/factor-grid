import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProjectInvitationEmail,
  escapeHtml,
} from '@/lib/email-templates/project-invitation';

const base = {
  inviterName: 'Ayesha Perera',
  projectTitle: 'Cockpit Display Review',
  role: 'editor',
  registered: false,
  appUrl: 'https://hfdir.example.com/',
};

test('escapeHtml escapes markup-significant characters', () => {
  assert.equal(escapeHtml(`<b>"A" & 'B'</b>`), '&lt;b&gt;&quot;A&quot; &amp; &#39;B&#39;&lt;/b&gt;');
  assert.equal(escapeHtml(undefined), '');
});

test('subject names the inviter and the project', () => {
  const { subject } = buildProjectInvitationEmail(base);
  assert.equal(subject, 'Ayesha Perera invited you to Cockpit Display Review on HFDIR');
});

test('unregistered recipients are sent to create an account', () => {
  const { html, text } = buildProjectInvitationEmail(base);
  assert.match(html, /href="https:\/\/hfdir\.example\.com\/sign-up"/);
  assert.match(html, /Create your account/);
  assert.match(text, /https:\/\/hfdir\.example\.com\/sign-up/);
});

test('registered recipients are pointed to the dashboard notifications', () => {
  const { html, text } = buildProjectInvitationEmail({ ...base, registered: true });
  assert.match(html, /href="https:\/\/hfdir\.example\.com\/dashboard"/);
  assert.match(html, /notifications bell/);
  assert.doesNotMatch(html, /sign-up/);
  assert.match(text, /notifications bell/);
});

test('trailing slashes in appUrl do not produce double slashes', () => {
  const { html } = buildProjectInvitationEmail({ ...base, appUrl: 'https://hfdir.example.com///' });
  assert.doesNotMatch(html, /example\.com\/\/sign-up/);
});

test('role label reflects the chosen role', () => {
  assert.match(buildProjectInvitationEmail(base).html, /Editor: can view and change project data/);
  assert.match(
    buildProjectInvitationEmail({ ...base, role: 'viewer' }).html,
    /Viewer: can view project data/,
  );
});

test('user-supplied values are escaped in the HTML body', () => {
  const { html } = buildProjectInvitationEmail({
    ...base,
    inviterName: '<img src=x onerror=alert(1)>',
    projectTitle: 'R&D "Phase" <2>',
    personalMessage: '<script>steal()</script>',
  });
  assert.doesNotMatch(html, /<img src=x/);
  assert.doesNotMatch(html, /<script>steal/);
  assert.match(html, /&lt;script&gt;steal\(\)&lt;\/script&gt;/);
  assert.match(html, /R&amp;D &quot;Phase&quot; &lt;2&gt;/);
});

test('personal message appears only when provided', () => {
  const without = buildProjectInvitationEmail(base);
  assert.doesNotMatch(without.html, /Message from/);
  assert.doesNotMatch(without.text, /Message from/);

  const withMessage = buildProjectInvitationEmail({ ...base, personalMessage: 'Please join us.' });
  assert.match(withMessage.html, /Message from Ayesha Perera/);
  assert.match(withMessage.text, /Please join us\./);
});

test('falls back to neutral wording when the inviter name is missing', () => {
  const { subject } = buildProjectInvitationEmail({ ...base, inviterName: '' });
  assert.match(subject, /^A team member invited you/);
});

test('html is a complete document', () => {
  const { html } = buildProjectInvitationEmail(base);
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<\/html>$/);
});
