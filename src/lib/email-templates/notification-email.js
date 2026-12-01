/**
 * Notification emails: mentions, assignments, status changes, due-date
 * reminders and the weekly project digest. Each builder returns
 * { subject, html, text } using the shared layout.
 */

import { renderEmail } from './layout';

/** Label for a status value in emails. */
const STATUS_LABELS = { open: 'Open', closed: 'Closed', transferred: 'Transferred' };

/**
 * @param {{ actorName: string, issueCode: string, issueTitle: string, projectTitle: string, message: string, appUrl: string, recipientName?: string }} input
 */
export function buildMentionEmail(input) {
  return renderEmail({
    subject: `${input.actorName} mentioned you on ${input.issueCode}`,
    greeting: greetingFor(input.recipientName),
    heading: `${input.actorName} mentioned you`,
    blocks: [
      { type: 'paragraph', text: `You were mentioned in a comment on ${input.issueCode} in ${input.projectTitle}.` },
      { type: 'rows', rows: [{ label: 'Issue', value: `${input.issueCode}: ${input.issueTitle}` }, { label: 'Project', value: input.projectTitle }] },
      { type: 'message', label: `Comment from ${input.actorName}`, text: input.message },
    ],
    cta: { label: 'Open the issue registry', url: `${input.appUrl}/projects/${input.projectId}/registry` },
    footer: 'You are receiving this because you were mentioned in HFDIR.',
  });
}

/**
 * @param {{ actorName: string, issueCode: string, issueTitle: string, projectTitle: string, projectId: string, dueDate?: string, appUrl: string, recipientName?: string }} input
 */
export function buildAssignedEmail(input) {
  const rows = [
    { label: 'Issue', value: `${input.issueCode}: ${input.issueTitle}` },
    { label: 'Project', value: input.projectTitle },
    { label: 'Assigned by', value: input.actorName },
  ];
  if (input.dueDate) rows.push({ label: 'Due date', value: input.dueDate });
  return renderEmail({
    subject: `${input.actorName} assigned you ${input.issueCode}`,
    greeting: greetingFor(input.recipientName),
    heading: `You are now responsible for ${input.issueCode}`,
    blocks: [
      { type: 'paragraph', text: `${input.actorName} assigned this issue to you.` },
      { type: 'rows', rows },
    ],
    cta: { label: 'Open the issue', url: `${input.appUrl}/projects/${input.projectId}/registry` },
    footer: 'You are receiving this because an issue was assigned to you in HFDIR.',
  });
}

/**
 * @param {{ actorName: string, issueCode: string, issueTitle: string, projectTitle: string, projectId: string, from: string, to: string, appUrl: string, recipientName?: string }} input
 */
export function buildStatusChangedEmail(input) {
  const from = STATUS_LABELS[input.from] ?? input.from;
  const to = STATUS_LABELS[input.to] ?? input.to;
  return renderEmail({
    subject: `${input.issueCode} is now ${to}`,
    greeting: greetingFor(input.recipientName),
    heading: `${input.issueCode} moved to ${to}`,
    blocks: [
      { type: 'paragraph', text: `${input.actorName} changed the status of an issue you are responsible for.` },
      {
        type: 'rows',
        rows: [
          { label: 'Issue', value: `${input.issueCode}: ${input.issueTitle}` },
          { label: 'Project', value: input.projectTitle },
          { label: 'Status', value: `${from} → ${to}` },
          { label: 'Changed by', value: input.actorName },
        ],
      },
    ],
    cta: { label: 'Open the issue', url: `${input.appUrl}/projects/${input.projectId}/registry` },
    footer: 'You are receiving this because you are responsible for this issue in HFDIR.',
  });
}

/**
 * Grouped due-date reminder: one email per person per day.
 * @param {{ items: { issueCode: string, issueTitle: string, projectTitle: string, dueDate: string, overdue: boolean, projectId: string }[], appUrl: string, recipientName?: string }} input
 */
export function buildReminderEmail(input) {
  const overdue = input.items.filter((item) => item.overdue);
  const dueSoon = input.items.filter((item) => !item.overdue);
  const parts = [];
  if (overdue.length) parts.push(`${overdue.length} overdue`);
  if (dueSoon.length) parts.push(`${dueSoon.length} due soon`);
  const summary = parts.join(' and ');

  const itemLines = (list) =>
    list.map((item) => `${item.issueCode} ${item.issueTitle} (${item.projectTitle}, due ${item.dueDate})`);

  const blocks = [{ type: 'paragraph', text: `You have ${summary} issue${input.items.length === 1 ? '' : 's'}.` }];
  if (overdue.length) blocks.push({ type: 'list', title: 'Overdue', items: itemLines(overdue) });
  if (dueSoon.length) blocks.push({ type: 'list', title: 'Due soon', items: itemLines(dueSoon) });

  return renderEmail({
    subject: overdue.length ? `Action needed: ${summary} issue(s) in HFDIR` : `Due soon: ${summary} issue(s) in HFDIR`,
    greeting: greetingFor(input.recipientName),
    heading: 'Issues that need your attention',
    blocks,
    cta: { label: 'Open HFDIR', url: `${input.appUrl}/dashboard` },
    footer: 'You receive this daily reminder while issues assigned to you are due or overdue.',
  });
}

/**
 * Weekly digest across the projects a person belongs to.
 * @param {{ projects: { title: string, projectId: string, newCount: number, closedCount: number, overdueCount: number, dueSoonCount: number, newTitles: string[] }[], weekLabel: string, appUrl: string, recipientName?: string }} input
 */
export function buildDigestEmail(input) {
  const blocks = [{ type: 'paragraph', text: `Here is what changed in your projects over the last 7 days (${input.weekLabel}).` }];
  for (const project of input.projects) {
    blocks.push({
      type: 'rows',
      rows: [
        { label: 'Project', value: project.title },
        { label: 'New issues', value: String(project.newCount) },
        { label: 'Closed', value: String(project.closedCount) },
        { label: 'Overdue', value: String(project.overdueCount) },
        { label: 'Due in next 7 days', value: String(project.dueSoonCount) },
      ],
    });
    if (project.newTitles.length) {
      blocks.push({ type: 'list', title: `New in ${project.title}`, items: project.newTitles });
    }
  }
  return renderEmail({
    subject: `Your HFDIR weekly digest (${input.weekLabel})`,
    greeting: greetingFor(input.recipientName),
    heading: 'Your weekly project digest',
    blocks,
    cta: { label: 'Open HFDIR', url: `${input.appUrl}/dashboard` },
    footer: 'You receive this weekly digest because you are a member of these projects in HFDIR.',
  });
}

function greetingFor(name) {
  return name?.trim() ? `Hi ${name.trim()},` : 'Hello,';
}

/**
 * Sent to everyone on a project when the owner deletes it.
 * @param {{ projectTitle: string, deletedByName: string, deletedAt: string, recipientName?: string }} input
 */
export function buildProjectDeletedEmail(input) {
  return renderEmail({
    subject: `${input.projectTitle} was deleted by ${input.deletedByName}`,
    greeting: greetingFor(input.recipientName),
    heading: `Project deleted: ${input.projectTitle}`,
    blocks: [
      {
        type: 'paragraph',
        text: `${input.deletedByName} deleted the project "${input.projectTitle}" on ${input.deletedAt}.`,
      },
      {
        type: 'rows',
        rows: [
          { label: 'Project', value: input.projectTitle },
          { label: 'Deleted by', value: input.deletedByName },
          { label: 'Deleted on', value: input.deletedAt },
        ],
      },
      {
        type: 'paragraph',
        text: 'You no longer have access to this project. Its issues, requirements, files, comments and history have been permanently removed and cannot be recovered. Any pending invitation to it has been cancelled.',
      },
    ],
    footer: 'You are receiving this because you were a member of, or were invited to, this project in HFDIR.',
  });
}
