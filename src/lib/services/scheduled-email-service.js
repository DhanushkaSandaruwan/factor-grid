import { connectToDatabase } from '@/lib/db';
import { Issue } from '@/models/issue';
import { Project } from '@/models/project';
import { DUE_SOON_DAYS, projectPeople } from './notification-service';
import { matchPerson } from '@/lib/mention-match';
import { buildDigestEmail, buildReminderEmail } from '@/lib/email-templates/notification-email';
import { readAppUrl, sendOnce, sendToUser } from './notification-email-service';
import { isoWeekKey } from '@/lib/iso-week';

/**
 * Scheduled emails, run by the cron endpoints:
 * - Due-date reminders: one grouped email per person per day, for open issues
 *   they are responsible for that are overdue or due within DUE_SOON_DAYS.
 * - Weekly digest: one email per person per ISO week, covering every project
 *   they belong to that had activity in the last 7 days.
 *
 * Both are idempotent through the email log, so running a job twice in the
 * same day or week sends nothing new.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_ITEMS_PER_EMAIL = 50;
const DIGEST_TITLES = 5;

const dayString = (date) => date.toISOString().slice(0, 10);

/** Start of the UTC day containing `now`. */
function startOfUtcDay(now) {
  return new Date(dayString(now));
}

/**
 * Send due-date reminders for the given moment.
 * @param {{ now?: Date }} [options]
 * @returns {Promise<{ recipients: number, sent: number, issues: number }>}
 */
export async function sendDueReminderEmails({ now = new Date() } = {}) {
  if (!readAppUrl()) return { recipients: 0, sent: 0, issues: 0, skipped: 'app_url_not_configured' };
  await connectToDatabase();

  const soon = new Date(now.getTime() + DUE_SOON_DAYS * DAY_MS);
  const startToday = startOfUtcDay(now);
  const issues = await Issue.find({ status: 'open', dueDate: { $ne: null, $lte: soon } })
    .select('issueId title assignee assigneeId dueDate project')
    .lean();
  if (issues.length === 0) return { recipients: 0, sent: 0, issues: 0 };

  const projects = new Map(
    (await Project.find({ _id: { $in: [...new Set(issues.map((i) => String(i.project)))] } }).lean()).map(
      (p) => [String(p._id), p],
    ),
  );

  // Group the due items by the person responsible for each issue.
  const byRecipient = new Map();
  const peopleCache = new Map();
  for (const issue of issues) {
    const project = projects.get(String(issue.project));
    if (!project) continue;
    const pid = String(project._id);
    if (!peopleCache.has(pid)) peopleCache.set(pid, await projectPeople(project));
    const people = peopleCache.get(pid);
    const responsible =
      (issue.assigneeId && people.find((p) => p.userId === issue.assigneeId)) ||
      (issue.assignee && matchPerson(issue.assignee, people)) ||
      null;
    const recipient = responsible?.userId ?? project.createdBy;
    if (!recipient) continue;

    const due = new Date(issue.dueDate);
    if (!byRecipient.has(recipient)) byRecipient.set(recipient, []);
    byRecipient.get(recipient).push({
      issueCode: issue.issueId,
      issueTitle: issue.title,
      projectTitle: project.title,
      projectId: pid,
      dueDate: dayString(due),
      overdue: due < startToday,
    });
  }

  let sent = 0;
  const key = (userId) => `reminder:${userId}:${dayString(now)}`;
  for (const [userId, items] of byRecipient) {
    const limited = items.slice(0, MAX_ITEMS_PER_EMAIL);
    const didSend = await sendOnce(key(userId), () =>
      sendToUser(
        userId,
        (contact) =>
          buildReminderEmail({
            items: limited,
            appUrl: readAppUrl(),
            recipientName: contact.firstName,
          }),
        'due_reminder',
      ),
    );
    if (didSend) sent += 1;
  }

  return { recipients: byRecipient.size, sent, issues: issues.length };
}

/**
 * Build the per-project summary used in the weekly digest, or null when the
 * project had no activity.
 */
async function summarizeProject(project, now) {
  const since = new Date(now.getTime() - 7 * DAY_MS);
  const soon = new Date(now.getTime() + 7 * DAY_MS);
  const startToday = startOfUtcDay(now);
  const projectId = project._id;

  const [created, closedCount, overdueCount, dueSoonCount] = await Promise.all([
    Issue.find({ project: projectId, createdAt: { $gte: since } })
      .sort({ createdAt: -1 })
      .select('issueId title')
      .lean(),
    Issue.countDocuments({ project: projectId, closedAt: { $gte: since } }),
    Issue.countDocuments({ project: projectId, status: 'open', dueDate: { $ne: null, $lt: startToday } }),
    Issue.countDocuments({
      project: projectId,
      status: 'open',
      dueDate: { $ne: null, $gte: startToday, $lte: soon },
    }),
  ]);

  const summary = {
    title: project.title,
    projectId: String(projectId),
    newCount: created.length,
    closedCount,
    overdueCount,
    dueSoonCount,
    newTitles: created.slice(0, DIGEST_TITLES).map((issue) => `${issue.issueId} ${issue.title}`),
  };
  const hasActivity = summary.newCount || summary.closedCount || summary.overdueCount || summary.dueSoonCount;
  return hasActivity ? summary : null;
}

/**
 * Send the weekly digest to everyone who belongs to a project with activity.
 * @param {{ now?: Date }} [options]
 * @returns {Promise<{ recipients: number, sent: number, projects: number }>}
 */
export async function sendWeeklyDigests({ now = new Date() } = {}) {
  if (!readAppUrl()) return { recipients: 0, sent: 0, projects: 0, skipped: 'app_url_not_configured' };
  await connectToDatabase();

  const projects = await Project.find({}).select('title createdBy').lean();
  const byRecipient = new Map();
  let activeProjects = 0;

  for (const project of projects) {
    const summary = await summarizeProject(project, now);
    if (!summary) continue;
    activeProjects += 1;
    const people = await projectPeople(project);
    for (const person of people) {
      if (!person.userId) continue;
      if (!byRecipient.has(person.userId)) byRecipient.set(person.userId, []);
      byRecipient.get(person.userId).push(summary);
    }
  }

  const weekStart = new Date(now.getTime() - 6 * DAY_MS);
  const weekLabel = `${dayString(weekStart)} to ${dayString(now)}`;
  let sent = 0;
  for (const [userId, summaries] of byRecipient) {
    const didSend = await sendOnce(`digest:${userId}:${isoWeekKey(now)}`, () =>
      sendToUser(
        userId,
        (contact) =>
          buildDigestEmail({
            projects: summaries,
            weekLabel,
            appUrl: readAppUrl(),
            recipientName: contact.firstName,
          }),
        'weekly_digest',
      ),
    );
    if (didSend) sent += 1;
  }

  return { recipients: byRecipient.size, sent, projects: activeProjects };
}
