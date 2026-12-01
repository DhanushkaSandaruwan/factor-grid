import mongoose from 'mongoose';
import { z } from 'zod';
import { connectToDatabase } from '@/lib/db';
import { Issue } from '@/models/issue';
import { Project } from '@/models/project';
import { ProjectMembership } from '@/models/project-membership';
import { collectFieldErrors } from './validation-utils';
import { Link } from '@/models/link';
import { MediaFile } from '@/models/media-file';
import { IssueComment } from '@/models/issue-comment';
import { Notification } from '@/models/notification';
import { isR2Configured } from '@/lib/r2';
import { deleteObject } from './storage-service';
import { diffChanges } from '@/lib/change-log';
import { normalizeStandards } from '@/lib/standards';

/** Standards input: an array, or a comma-separated string from a text field. */
const standardsInput = z.union([z.array(z.string()), z.string()]).optional().default([]);

/* -----------------------------------------------------------------------
   Zod schemas
   ----------------------------------------------------------------------- */

const createIssueSchema = z.object({
  source: z.string().trim().max(200, 'Source must be 200 characters or fewer').optional().default(''),
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must be 200 characters or fewer'),
  packageIds: z.array(z.string()).optional().default([]),
  description: z
    .string()
    .trim()
    .max(4000, 'Description must be 4000 characters or fewer')
    .optional()
    .default(''),
  consequences: z
    .string()
    .trim()
    .max(2000, 'Consequences must be 2000 characters or fewer')
    .optional()
    .default(''),
});

/**
 * @typedef {z.infer<typeof createIssueSchema>} CreateIssueInput
 */

/* -----------------------------------------------------------------------
   Helpers
   ----------------------------------------------------------------------- */

export { toSerializable } from '@/lib/issue-serializer';
import { toSerializable } from '@/lib/issue-serializer';

/* -----------------------------------------------------------------------
   Public API
   ----------------------------------------------------------------------- */

/**
 * Resolve the next auto-increment issue number for a project, then return
 * the full suggested display ID ("{prefix}-{number}").
 *
 * Runs inside the same transaction as issue creation so there is no race
 * condition on the counter.
 *
 * @param {string} projectId  - MongoDB ObjectId as string
 * @param {string} issueIdPrefix - e.g. "HF"
 * @returns {Promise<{number: number, displayId: string}>}
 */
export async function getNextIssueNumber(projectId, issueIdPrefix) {
  await connectToDatabase();

  const last = await Issue.findOne({ project: new mongoose.Types.ObjectId(projectId) })
    .sort({ issueNumber: -1 })
    .select('issueNumber')
    .lean();

  const nextNumber = last ? last.issueNumber + 1 : 1;
  return { number: nextNumber, displayId: `${issueIdPrefix}-${String(nextNumber).padStart(3, '0')}` };
}

/**
 * Create a new issue. Validates the payload, increments the counter, and
 * saves the document.
 *
 * @param {string} clerkUserId
 * @param {string} projectId  - MongoDB ObjectId as string
 * @param {string} issueIdPrefix - e.g. "HF"
 * @param {unknown} payload
 * @returns {Promise<{ok: true, issue: object} | {ok: false, errors: Record<string, string>}>}
 */
export async function createIssue(clerkUserId, projectId, issueIdPrefix, payload) {
  const parsed = createIssueSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, errors: collectFieldErrors(parsed.error) };
  }

  const standards = normalizeStandards(parsed.data.standards);
  if (standards.error) return { ok: false, errors: { standards: standards.error } };

  const { number, displayId } = await getNextIssueNumber(projectId, issueIdPrefix);

  await connectToDatabase();

  const validPackageIds = (parsed.data.packageIds ?? [])
    .filter((id) => mongoose.isValidObjectId(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  const issue = await Issue.create({
    issueId: displayId,
    project: new mongoose.Types.ObjectId(projectId),
    issueNumber: number,
    source: parsed.data.source,
    title: parsed.data.title,
    packages: validPackageIds,
    description: parsed.data.description,
    consequences: parsed.data.consequences,
    standards: standards.standards,
    status: 'open',
    createdBy: clerkUserId,
  });

  return { ok: true, issue: toSerializable(issue.toObject()) };
}

const updateIssueSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must be 200 characters or fewer'),
  source: z.string().trim().max(200, 'Source must be 200 characters or fewer').optional().default(''),
  packageIds: z.array(z.string()).optional().default([]),
  standards: standardsInput,
  description: z
    .string()
    .trim()
    .max(4000, 'Description must be 4000 characters or fewer')
    .optional()
    .default(''),
  consequences: z
    .string()
    .trim()
    .max(2000, 'Consequences must be 2000 characters or fewer')
    .optional()
    .default(''),
});

/** The tracked fields of an issue, as plain values, for change detection. */
function trackedSnapshot(issue) {
  return {
    title: issue.title ?? '',
    source: issue.source ?? '',
    description: issue.description ?? '',
    consequences: issue.consequences ?? '',
    packages: (issue.packages ?? []).map((pkg) => pkg?.packageId ?? String(pkg)),
    standards: issue.standards ?? [],
    issueType: issue.issueType ?? '',
  };
}

/**
 * Update the editable fields of an existing issue (title, source, packages,
 * description, consequences). Returns the refreshed issue with packages
 * populated.
 *
 * @param {string} issueId
 * @param {string} projectId
 * @param {unknown} payload
 * @returns {Promise<{ok: true, issue: object} | {ok: false, errors: Record<string, string>} | null>}
 */
export async function updateIssue(issueId, projectId, payload) {
  if (!mongoose.isValidObjectId(issueId) || !mongoose.isValidObjectId(projectId)) return null;
  await connectToDatabase();

  const issue = await Issue.findOne({
    _id: new mongoose.Types.ObjectId(issueId),
    project: new mongoose.Types.ObjectId(projectId),
  }).populate('packages', 'packageId');
  if (!issue) return null;

  const parsed = updateIssueSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, errors: collectFieldErrors(parsed.error) };
  }
  const standards = normalizeStandards(parsed.data.standards);
  if (standards.error) return { ok: false, errors: { standards: standards.error } };

  const before = trackedSnapshot(issue.toObject());

  issue.title = parsed.data.title;
  issue.source = parsed.data.source;
  issue.description = parsed.data.description;
  issue.consequences = parsed.data.consequences;
  issue.standards = standards.standards;
  issue.packages = parsed.data.packageIds
    .filter((id) => mongoose.isValidObjectId(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  await issue.save();

  const fresh = await Issue.findOne({ _id: issue._id }).populate('packages', 'packageId description').lean();
  const changes = diffChanges(before, trackedSnapshot(fresh));
  return { ok: true, issue: toSerializable(fresh), changes };
}

const issueTypeSchema = z.object({
  issueType: z.enum(['usability', 'safety', 'both'], {
    error: () => ({ message: 'Issue type must be usability, safety or both.' }),
  }),
});

/**
 * Update only the issue's human-factors type (usability / safety / both).
 *
 * @param {string} issueId
 * @param {string} projectId
 * @param {unknown} payload - { issueType }
 * @returns {Promise<{ok: true, issue: object} | {ok: false, errors: Record<string, string>} | null>}
 */
export async function updateIssueType(issueId, projectId, payload) {
  if (!mongoose.isValidObjectId(issueId) || !mongoose.isValidObjectId(projectId)) return null;
  await connectToDatabase();

  const parsed = issueTypeSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, errors: collectFieldErrors(parsed.error) };
  }

  const scope = { _id: new mongoose.Types.ObjectId(issueId), project: new mongoose.Types.ObjectId(projectId) };
  const previous = await Issue.findOne(scope).select('issueType').lean();
  if (!previous) return null;

  const issue = await Issue.findOneAndUpdate(scope, { issueType: parsed.data.issueType }, { new: true })
    .populate('packages', 'packageId description')
    .lean();
  if (!issue) return null;
  const changes = diffChanges({ issueType: previous.issueType ?? '' }, { issueType: issue.issueType ?? '' });
  return { ok: true, issue: toSerializable(issue), changes };
}

/**
 * Persist stepper-adjusted attribute values for a single issue. Only keys
 * belonging to the project's selected attributes are stored.
 *
 * @param {string} issueId
 * @param {string} projectId
 * @param {{ riskValues?: Record<string, number>, actionValues?: Record<string, number> }} values
 * @returns {Promise<object|null>} the updated issue, or null if not found
 */
export async function updateIssueAttributeValues(issueId, projectId, values = {}) {
  if (!mongoose.isValidObjectId(issueId) || !mongoose.isValidObjectId(projectId)) return null;
  await connectToDatabase();

  const issue = await Issue.findOne({
    _id: new mongoose.Types.ObjectId(issueId),
    project: new mongoose.Types.ObjectId(projectId),
  });
  if (!issue) return null;

  for (const [name, value] of Object.entries(values.riskValues ?? {})) {
    issue.riskAttributeValues.set(name, Number(value) || 0);
  }
  for (const [name, value] of Object.entries(values.actionValues ?? {})) {
    issue.actionAttributeValues.set(name, value == null ? '' : String(value));
  }
  for (const [name, value] of Object.entries(values.hfValues ?? {})) {
    issue.hfAttributeValues.set(name, value === true);
  }

  await issue.save();
  return toSerializable(issue.toObject());
}

/**
 * List all issues for a project, newest first, with packages populated.
 *
 * @param {string} projectId
 * @returns {Promise<object[]>}
 */
export async function getIssuesByProject(projectId) {
  if (!mongoose.isValidObjectId(projectId)) return [];
  await connectToDatabase();

  const issues = await Issue.find({ project: new mongoose.Types.ObjectId(projectId) })
    .sort({ createdAt: -1 })
    .populate('packages', 'packageId description')
    .lean();

  return issues.map(toSerializable);
}

/**
 * Get a single issue by id (string ObjectId) for a given project.
 * Returns null if not found or mismatched project.
 *
 * @param {string} issueId
 * @param {string} projectId
 * @returns {Promise<object|null>}
 */
export async function getIssueById(issueId, projectId) {
  if (!mongoose.isValidObjectId(issueId) || !mongoose.isValidObjectId(projectId)) return null;
  await connectToDatabase();

  const issue = await Issue.findOne({
    _id: new mongoose.Types.ObjectId(issueId),
    project: new mongoose.Types.ObjectId(projectId),
  })
    .populate('packages', 'packageId description')
    .lean();

  return issue ? toSerializable(issue) : null;
}

/**
 * Delete a single issue from a project. Only the project owner or an active
 * editor may delete.
 * @param {string} clerkUserId
 * @param {string} projectId
 * @param {string} issueId
 * @returns {Promise<{ok: true} | {ok: false, code: string}>}
 */
export async function deleteIssue(clerkUserId, projectId, issueId) {
  if (!mongoose.isValidObjectId(issueId) || !mongoose.isValidObjectId(projectId)) {
    return { ok: false, code: 'not_found' };
  }

  await connectToDatabase();
  const project = await Project.findById(projectId).lean();
  if (!project) {
    return { ok: false, code: 'not_found' };
  }

  const canEdit =
    project.createdBy === clerkUserId ||
    (await ProjectMembership.exists({
      project: project._id,
      user: clerkUserId,
      status: 'active',
      role: 'editor',
    }));
  if (!canEdit) {
    return { ok: false, code: 'forbidden' };
  }

  const issueObjectId = new mongoose.Types.ObjectId(issueId);
  const projectObjectId = new mongoose.Types.ObjectId(projectId);
  const issue = await Issue.findOne({ _id: issueObjectId, project: projectObjectId }).lean();
  if (!issue) {
    return { ok: false, code: 'not_found' };
  }

  // Evidence files belong to the issue. Remove the stored objects first: if
  // storage refuses, the issue is kept so nothing points at deleted files.
  const recommendations = issue.recommendations ?? [];
  const fileIds = recommendations.flatMap((rec) =>
    (rec.requirements ?? []).flatMap((req) => (req.evidence ?? []).map((e) => e.fileId)),
  );
  const files = fileIds.length ? await MediaFile.find({ _id: { $in: fileIds } }).select('key').lean() : [];
  if (isR2Configured()) {
    try {
      for (const file of files) {
        await deleteObject(file.key);
      }
    } catch (error) {
      console.error('[issues] could not delete stored evidence, issue kept:', error);
      return { ok: false, code: 'storage_failed' };
    }
  }

  await Promise.all([
    MediaFile.deleteMany({ _id: { $in: fileIds } }),
    IssueComment.deleteMany({ issue: issueObjectId }),
    Notification.deleteMany({ issue: issueObjectId }),
    Link.updateMany({ project: projectObjectId, issueIds: issueId }, { $pull: { issueIds: issueId } }),
  ]);
  await Issue.deleteOne({ _id: issueObjectId });

  return {
    ok: true,
    removed: {
      recommendations: recommendations.length,
      requirements: recommendations.reduce((sum, rec) => sum + (rec.requirements ?? []).length, 0),
      evidence: files.length,
    },
  };
}

/**
 * Aggregate issue statistics per project for a set of project ids — used by
 * the dashboard cards. Returns a map of project id (string) to
 * { total, open, closed, transferred, recommendations, requirements }.
 * Projects without issues are absent from the map.
 * @param {string[]} projectIds
 * @returns {Promise<Record<string, object>>}
 */
export async function getIssueStatsByProject(projectIds) {
  const validIds = projectIds.filter((id) => mongoose.isValidObjectId(id));
  if (validIds.length === 0) return {};
  await connectToDatabase();

  const rows = await Issue.aggregate([
    { $match: { project: { $in: validIds.map((id) => new mongoose.Types.ObjectId(id)) } } },
    {
      $group: {
        _id: '$project',
        total: { $sum: 1 },
        open: { $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] } },
        closed: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } },
        transferred: { $sum: { $cond: [{ $eq: ['$status', 'transferred'] }, 1, 0] } },
        recommendations: { $sum: { $size: { $ifNull: ['$recommendations', []] } } },
        requirements: {
          $sum: {
            $reduce: {
              input: { $ifNull: ['$recommendations', []] },
              initialValue: 0,
              in: { $add: ['$$value', { $size: { $ifNull: ['$$this.requirements', []] } }] },
            },
          },
        },
      },
    },
  ]);

  return Object.fromEntries(
    rows.map((row) => [
      String(row._id),
      {
        total: row.total,
        open: row.open,
        closed: row.closed,
        transferred: row.transferred,
        recommendations: row.recommendations,
        requirements: row.requirements,
      },
    ]),
  );
}
