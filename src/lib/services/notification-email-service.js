import { clerkClient } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/db';
import { isEmailConfigured, sendEmail } from '@/lib/email';
import { EmailLog } from '@/models/email-log';
import { getEmailPreferences } from './email-preferences-service';
import { isEmailCategoryEnabled } from '@/lib/email-preferences';
import {
  buildAssignedEmail,
  buildMentionEmail,
  buildProjectDeletedEmail,
  buildStatusChangedEmail,
} from '@/lib/email-templates/notification-email';

/**
 * Email versions of the in-app notifications: mentions, assignments and
 * status changes. Every function here is best effort. A failed email is
 * logged and never undoes or fails the change that caused it.
 */

/** Absolute base URL for links in emails, from `APP_URL`. */
export function readAppUrl() {
  return (process.env.APP_URL ?? '').trim().replace(/\/+$/, '');
}

/**
 * Email address and first name for a Clerk user, or null when unavailable.
 * @param {string} clerkUserId
 * @returns {Promise<{ email: string, firstName: string } | null>}
 */
export async function getUserContact(clerkUserId) {
  if (!clerkUserId) return null;
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(clerkUserId);
    const email = user.primaryEmailAddress?.emailAddress ?? '';
    return email ? { email, firstName: user.firstName ?? '' } : null;
  } catch (error) {
    console.error('[notification-email] failed to load user contact:', error);
    return null;
  }
}

/**
 * Send one email to a user. Returns true when it was sent.
 * @param {string} userId
 * @param {(contact: { email: string, firstName: string }) => { subject: string, html: string, text: string }} build
 * @param {string} category - tag for the Resend dashboard
 */
export async function sendToUser(userId, build, category) {
  if (!isEmailConfigured() || !readAppUrl()) return false;
  try {
    // Respect the person's choice to switch this kind of email off.
    const preferences = await getEmailPreferences(userId);
    if (!isEmailCategoryEnabled(preferences, category)) return false;
    const contact = await getUserContact(userId);
    if (!contact) return false;
    const content = build(contact);
    await sendEmail({
      to: contact.email,
      subject: content.subject,
      html: content.html,
      text: content.text,
      tags: [{ name: 'category', value: category }],
    });
    return true;
  } catch (error) {
    console.error(`[notification-email] failed to send ${category} email:`, error);
    return false;
  }
}

/**
 * Send an email at most once per key. Used for scheduled reminders and
 * digests, which can be triggered more than once. The key is claimed before
 * sending and released again if sending fails, so a retry can still succeed.
 * @param {string} key
 * @param {() => Promise<boolean>} send
 * @returns {Promise<boolean>} true when this call sent the email
 */
export async function sendOnce(key, send) {
  if (!isEmailConfigured() || !readAppUrl()) return false;
  await connectToDatabase();
  try {
    await EmailLog.create({ key });
  } catch (error) {
    if (error?.code === 11000) return false;
    throw error;
  }
  const sent = await send();
  if (!sent) await EmailLog.deleteOne({ key });
  return sent;
}

/**
 * Tell a person they were mentioned in a comment.
 * @param {{ recipientId: string, actorName: string, projectId: string, projectTitle: string, issueCode: string, issueTitle: string, message: string }} input
 */
export function emailMention(input) {
  const appUrl = readAppUrl();
  return sendToUser(
    input.recipientId,
    (contact) =>
      buildMentionEmail({ ...input, recipientName: contact.firstName, appUrl }),
    'mention',
  );
}

/**
 * Tell a person an issue was assigned to them.
 * @param {{ recipientId: string, actorName: string, projectId: string, projectTitle: string, issueCode: string, issueTitle: string, dueDate?: string }} input
 */
export function emailAssigned(input) {
  const appUrl = readAppUrl();
  return sendToUser(
    input.recipientId,
    (contact) => buildAssignedEmail({ ...input, recipientName: contact.firstName, appUrl }),
    'assigned',
  );
}

/**
 * Tell a person an issue they are responsible for changed status.
 * @param {{ recipientId: string, actorName: string, projectId: string, projectTitle: string, issueCode: string, issueTitle: string, from: string, to: string }} input
 */
export function emailStatusChanged(input) {
  const appUrl = readAppUrl();
  return sendToUser(
    input.recipientId,
    (contact) => buildStatusChangedEmail({ ...input, recipientName: contact.firstName, appUrl }),
    'status_changed',
  );
}

/**
 * Tell one address that a project was deleted. Returns true when sent.
 * Does not depend on a Clerk account, so it also reaches pending invitees.
 * @param {{ email: string, firstName?: string, projectTitle: string, deletedByName: string, deletedAt: string }} input
 */
export async function emailProjectDeleted(input) {
  if (!isEmailConfigured()) return false;
  try {
    const content = buildProjectDeletedEmail({
      projectTitle: input.projectTitle,
      deletedByName: input.deletedByName,
      deletedAt: input.deletedAt,
      recipientName: input.firstName,
    });
    await sendEmail({
      to: input.email,
      subject: content.subject,
      html: content.html,
      text: content.text,
      tags: [{ name: 'category', value: 'project_deleted' }],
    });
    return true;
  } catch (error) {
    console.error('[notification-email] failed to send project-deleted email:', error);
    return false;
  }
}

/**
 * Email everyone on a project that it was deleted. Each address is tried on
 * its own, so one bad address does not stop the rest.
 * @param {{ recipients: { email: string, firstName?: string }[], projectTitle: string, deletedByName: string, deletedAt: string }} input
 * @returns {Promise<{ sent: number, failed: number }>}
 */
export async function notifyProjectDeleted({ recipients, projectTitle, deletedByName, deletedAt }) {
  let sent = 0;
  let failed = 0;
  const seen = new Set();
  for (const recipient of recipients) {
    const address = recipient.email.trim().toLowerCase();
    if (seen.has(address)) continue;
    seen.add(address);
    const ok = await emailProjectDeleted({ ...recipient, projectTitle, deletedByName, deletedAt });
    if (ok) sent += 1;
    else failed += 1;
  }
  return { sent, failed };
}
