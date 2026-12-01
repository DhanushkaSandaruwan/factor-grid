import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAssignedEmail,
  buildDigestEmail,
  buildMentionEmail,
  buildReminderEmail,
  buildStatusChangedEmail,
} from '@/lib/email-templates/notification-email';

const appUrl = 'https://hfdir.example.com';

test('mention email quotes the comment and links to the registry', () => {
  const mail = buildMentionEmail({
    actorName: 'Ayesha',
    issueCode: 'HF-001',
    issueTitle: 'Button too small',
    projectTitle: 'Cockpit',
    projectId: 'p1',
    message: '<b>@Nimal</b> please check',
    appUrl,
    recipientName: 'Nimal',
  });
  assert.equal(mail.subject, 'Ayesha mentioned you on HF-001');
  assert.match(mail.html, /&lt;b&gt;@Nimal&lt;\/b&gt; please check/);
  assert.match(mail.html, /https:\/\/hfdir\.example\.com\/projects\/p1\/registry/);
  assert.match(mail.text, /please check/);
});

test('assigned email includes the due date only when set', () => {
  const base = { actorName: 'A', issueCode: 'HF-1', issueTitle: 't', projectTitle: 'P', projectId: 'p', appUrl };
  assert.doesNotMatch(buildAssignedEmail(base).html, /Due date/);
  assert.match(buildAssignedEmail({ ...base, dueDate: '2026-05-01' }).html, /2026-05-01/);
});

test('status change email shows the from and to labels', () => {
  const mail = buildStatusChangedEmail({
    actorName: 'A',
    issueCode: 'HF-1',
    issueTitle: 't',
    projectTitle: 'P',
    projectId: 'p',
    from: 'open',
    to: 'closed',
    appUrl,
  });
  assert.equal(mail.subject, 'HF-1 is now Closed');
  assert.match(mail.html, /Open → Closed/);
});

test('reminder email groups overdue and due-soon items and pluralises', () => {
  const mail = buildReminderEmail({
    items: [
      { issueCode: 'HF-1', issueTitle: 'a', projectTitle: 'P', dueDate: '2026-01-01', overdue: true, projectId: 'p' },
      { issueCode: 'HF-2', issueTitle: 'b', projectTitle: 'P', dueDate: '2026-01-05', overdue: false, projectId: 'p' },
    ],
    appUrl,
  });
  assert.equal(mail.subject, 'Action needed: 1 overdue and 1 due soon issue(s) in HFDIR');
  assert.match(mail.text, /Overdue/);
  assert.match(mail.text, /Due soon/);
  assert.match(mail.html, /You have 1 overdue and 1 due soon issues\./);
});

test('digest email has one block per project and escapes titles', () => {
  const mail = buildDigestEmail({
    projects: [
      { title: 'Cockpit <A>', projectId: 'p1', newCount: 2, closedCount: 1, overdueCount: 0, dueSoonCount: 3, newTitles: ['HF-9 <x>'] },
    ],
    weekLabel: '2026-11-23 to 2026-11-29',
    appUrl,
  });
  assert.match(mail.html, /Cockpit &lt;A&gt;/);
  assert.match(mail.html, /HF-9 &lt;x&gt;/);
  assert.match(mail.subject, /weekly digest/);
});

test('greeting falls back when the recipient name is missing', () => {
  const mail = buildDigestEmail({ projects: [], weekLabel: 'w', appUrl });
  assert.match(mail.text, /^Hello,/);
});

test('project-deleted email names the project and who deleted it', async () => {
  const { buildProjectDeletedEmail } = await import('@/lib/email-templates/notification-email');
  const mail = buildProjectDeletedEmail({
    projectTitle: 'Cockpit <Review>',
    deletedByName: 'Ayesha Perera',
    deletedAt: '2026-12-01',
    recipientName: 'Nimal',
  });
  assert.equal(mail.subject, 'Cockpit <Review> was deleted by Ayesha Perera');
  assert.match(mail.html, /Cockpit &lt;Review&gt;/);
  assert.match(mail.text, /Ayesha Perera deleted the project "Cockpit <Review>" on 2026-12-01/);
  assert.match(mail.text, /cannot be recovered/);
  assert.match(mail.text, /^Hi Nimal,/);
});
