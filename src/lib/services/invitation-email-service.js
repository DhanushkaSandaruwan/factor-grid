import { clerkClient } from '@clerk/nextjs/server';
import { isEmailConfigured, sendEmail } from '@/lib/email';
import { buildProjectInvitationEmail } from '@/lib/email-templates/project-invitation';

/**
 * Sends the "X invited you to project Y" email after a membership invitation
 * is created or re-sent.
 *
 * Never throws. An invitation is saved in the database first, and an email
 * problem must not undo it or make the request look failed. The result says
 * whether the email went out, so the caller can tell the user.
 */

/**
 * Absolute base URL for links in emails, from `APP_URL`.
 * @returns {string} empty string when not configured
 */
export function readAppUrl() {
  return (process.env.APP_URL ?? '').trim().replace(/\/+$/, '');
}

/**
 * Display name of a Clerk user, or a neutral fallback.
 * @param {string} clerkUserId
 * @returns {Promise<string>}
 */
async function getInviterName(clerkUserId) {
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(clerkUserId);
    const name = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
    return name || 'A HFDIR team member';
  } catch (error) {
    console.error('[invitation-email] failed to load inviter:', error);
    return 'A HFDIR team member';
  }
}

/**
 * @param {object} args
 * @param {string} args.invitedBy       Clerk user id of the inviter.
 * @param {{ title: string }} args.project
 * @param {{ email: string, role: 'editor'|'viewer', firstName?: string, personalMessage?: string }} args.membership
 * @param {boolean} args.registered     Whether the invitee already has an account.
 * @returns {Promise<{ sent: true, id: string } | { sent: false, reason: string }>}
 */
export async function sendProjectInvitationEmail({ invitedBy, project, membership, registered }) {
  if (!isEmailConfigured()) {
    return { sent: false, reason: 'email_not_configured' };
  }
  const appUrl = readAppUrl();
  if (!appUrl) {
    console.error('[invitation-email] APP_URL is not set, invitation email skipped.');
    return { sent: false, reason: 'app_url_not_configured' };
  }

  try {
    const inviterName = await getInviterName(invitedBy);
    const content = buildProjectInvitationEmail({
      inviterName,
      projectTitle: project.title,
      role: membership.role,
      personalMessage: membership.personalMessage,
      recipientName: membership.firstName,
      registered,
      appUrl,
    });

    const { id } = await sendEmail({
      to: membership.email,
      subject: content.subject,
      html: content.html,
      text: content.text,
      tags: [{ name: 'category', value: 'project_invitation' }],
    });
    return { sent: true, id };
  } catch (error) {
    console.error('[invitation-email] failed to send invitation email:', error);
    return { sent: false, reason: error?.code ?? 'send_failed' };
  }
}
