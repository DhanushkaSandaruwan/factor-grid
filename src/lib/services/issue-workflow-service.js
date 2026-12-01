import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db';
import { Issue } from '@/models/issue';
import { ISSUE_STATUSES, closureBlocker, validateSignature } from '@/lib/issue-workflow-rules';
import { diffChanges, summarizeChanges } from '@/lib/change-log';
import { toSerializable } from './issue-service';
import { getUserProfile } from './user-profile-service';
import { projectPeople } from './notification-service';
import { emailAssigned, emailStatusChanged } from './notification-email-service';
import { recordAudit } from './audit-service';
import { Project } from '@/models/project';

/** Most issues one bulk request may change. */
export const MAX_BULK_ISSUES = 200;

async function displayName(clerkUserId) {
  try {
    const profile = await getUserProfile(clerkUserId);
    return [profile?.firstName, profile?.lastName].filter(Boolean).join(' ').trim() || 'Team member';
  } catch {
    return 'Team member';
  }
}

const day = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

/**
 * Change an issue's status, assignee or due date.
 *
 * - Closing requires every requirement to be closed (see closureBlocker) and a
 *   typed name as sign-off. The closer, time and name are stored on the issue.
 * - Reopening or moving to another status clears the sign-off.
 * - Assignments and status changes send an email to the people concerned
 *   (best effort, never fails the change).
 *
 * @param {string} issueId
 * @param {string} projectId
 * @param {string} actor - Clerk user id of the person making the change
 * @param {{ status?: string, signature?: string, assigneeId?: string, dueDate?: string|null }} body
 * @returns {Promise<null | {ok: true, issue: object, summary: string, changes: object[]} | {ok: false, errors: Record<string, string>}>}
 */
export async function updateIssueWorkflow(issueId, projectId, actor, body) {
  if (!mongoose.isValidObjectId(issueId) || !mongoose.isValidObjectId(projectId)) return null;
  await connectToDatabase();

  const issue = await Issue.findOne({
    _id: new mongoose.Types.ObjectId(issueId),
    project: new mongoose.Types.ObjectId(projectId),
  });
  if (!issue) return null;

  const before = {
    status: issue.status,
    assignee: issue.assignee,
    dueDate: issue.dueDate,
  };
  const extraChanges = [];
  const errors = {};
  let newAssignee = null;

  if (body.status !== undefined) {
    const next = String(body.status);
    if (!ISSUE_STATUSES.includes(next)) {
      errors.status = 'Choose a valid status.';
    } else if (next === 'closed') {
      const blocker = closureBlocker(issue.toObject());
      const { name, error } = validateSignature(body.signature);
      if (blocker) errors.status = blocker;
      if (error) errors.signature = error;
      if (!blocker && !error) {
        issue.status = 'closed';
        issue.closedAt = new Date();
        issue.closedBy = actor;
        issue.closedByName = await displayName(actor);
        issue.signedName = name;
        extraChanges.push({ field: 'signedName', label: 'Signed by', from: '', to: name });
      }
    } else if (issue.status !== next) {
      issue.status = next;
      issue.closedAt = null;
      issue.closedBy = '';
      issue.closedByName = '';
      issue.signedName = '';
    }
  }

  if (body.assigneeId !== undefined) {
    const chosen = String(body.assigneeId ?? '');
    if (chosen === '') {
      issue.assigneeId = '';
      issue.assignee = '';
    } else {
      const project = await Project.findById(issue.project).lean();
      const person = project ? (await projectPeople(project)).find((p) => p.userId === chosen) : null;
      if (!person) {
        errors.assigneeId = 'Choose someone who is a member of this project.';
      } else if (issue.assigneeId !== chosen) {
        issue.assigneeId = person.userId;
        issue.assignee = person.name;
        newAssignee = person;
      }
    }
  }

  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === '') {
      issue.dueDate = null;
    } else {
      const date = new Date(body.dueDate);
      if (Number.isNaN(date.getTime())) {
        errors.dueDate = 'Enter a valid date.';
      } else {
        issue.dueDate = date;
      }
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const after = { status: issue.status, assignee: issue.assignee, dueDate: issue.dueDate };
  const changes = [...diffChanges(before, after), ...extraChanges];

  await issue.save();

  if (changes.length > 0) {
    await sendWorkflowEmails({ issue, actor, before, after, newAssignee });
  }

  return {
    ok: true,
    issue: toSerializable(issue.toObject()),
    summary: summarizeChanges(changes),
    changes,
  };
}

/**
 * Email the people affected by a workflow change. Skips the actor, so people
 * are not emailed about their own changes. Never throws.
 */
async function sendWorkflowEmails({ issue, actor, before, after, newAssignee }) {
  try {
    const project = await Project.findById(issue.project).select('title createdBy').lean();
    if (!project) return;
    const actorName = await displayName(actor);
    const base = {
      actorName,
      projectId: String(project._id),
      projectTitle: project.title,
      issueCode: issue.issueId,
      issueTitle: issue.title,
    };

    if (newAssignee && newAssignee.userId !== actor) {
      await emailAssigned({
        ...base,
        recipientId: newAssignee.userId,
        dueDate: after.dueDate ? day(after.dueDate) : undefined,
      });
    }

    if (before.status !== after.status) {
      const recipients = new Set();
      if (issue.assigneeId) recipients.add(issue.assigneeId);
      // The project owner also hears about closures and reopenings.
      recipients.add(project.createdBy);
      recipients.delete(actor);
      for (const recipientId of recipients) {
        await emailStatusChanged({ ...base, recipientId, from: before.status, to: after.status });
      }
    }
  } catch (error) {
    console.error('[workflow] failed to send change emails:', error);
  }
}

/**
 * Apply one change to many issues at once. Closing is not allowed here,
 * because each close needs its own sign-off.
 *
 * @param {string} projectId
 * @param {string} actor
 * @param {{ issueIds: string[], action: 'status'|'assignee'|'dueDate', value: string|null }} input
 * @returns {Promise<{ok: true, updated: string[], failed: {issueId: string, error: string}[]} | {ok: false, errors: Record<string, string>}>}
 */
export async function bulkUpdateIssueWorkflow(projectId, actor, input) {
  const ids = Array.isArray(input?.issueIds) ? [...new Set(input.issueIds.map(String))] : [];
  if (ids.length === 0) return { ok: false, errors: { issueIds: 'Select at least one issue.' } };
  if (ids.length > MAX_BULK_ISSUES) {
    return { ok: false, errors: { issueIds: `Change at most ${MAX_BULK_ISSUES} issues at once.` } };
  }
  if (ids.some((id) => !mongoose.isValidObjectId(id))) {
    return { ok: false, errors: { issueIds: 'One or more issues are not valid.' } };
  }

  let body;
  if (input.action === 'status') {
    if (!['open', 'transferred'].includes(input.value)) {
      return {
        ok: false,
        errors: { value: 'Bulk changes can set status to open or transferred. Close issues one at a time with a sign-off.' },
      };
    }
    body = { status: input.value };
  } else if (input.action === 'assignee') {
    body = { assigneeId: input.value ?? '' };
  } else if (input.action === 'dueDate') {
    body = { dueDate: input.value || null };
  } else {
    return { ok: false, errors: { action: 'Choose a valid bulk action.' } };
  }

  const updated = [];
  const failed = [];
  for (const issueId of ids) {
    const result = await updateIssueWorkflow(issueId, projectId, actor, body);
    if (!result) {
      failed.push({ issueId, error: 'Issue not found.' });
      continue;
    }
    if (!result.ok) {
      failed.push({ issueId, error: Object.values(result.errors).join(' ') });
      continue;
    }
    updated.push(issueId);
    if (result.changes.length > 0) {
      await recordAudit({
        projectId,
        issueId,
        actor,
        action: 'issue.workflow',
        summary: result.summary,
        changes: result.changes,
      });
    }
  }
  return { ok: true, updated, failed };
}
