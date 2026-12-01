import mongoose from 'mongoose';
import { z } from 'zod';
import { connectToDatabase } from '@/lib/db';
import { Project } from '@/models/project';
import { ProjectMembership } from '@/models/project-membership';
import { Issue } from '@/models/issue';
import { Link } from '@/models/link';
import { MediaFile } from '@/models/media-file';
import { IssueComment } from '@/models/issue-comment';
import { Notification } from '@/models/notification';
import { ProjectBaseline } from '@/models/project-baseline';
import { AuditEvent } from '@/models/audit-event';
import { ImportBatch } from '@/models/import-batch';
import { IssueTemplate } from '@/models/issue-template';
import { getUserContact, notifyProjectDeleted } from './notification-email-service';
import { getUserProfile } from './user-profile-service';
import { isR2Configured } from '@/lib/r2';
import { deleteObject } from './storage-service';
import { resolveAttributeSelections } from './attribute-option-service';
import { getPackagesByIds } from './package-service';
import { collectFieldErrors } from './validation-utils';

export const projectBasicsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Project title must be at least 3 characters')
    .max(150, 'Project title must be 150 characters or fewer'),
  client: z.string().trim().min(1, 'Client is required').max(150, 'Client must be 150 characters or fewer'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be 2000 characters or fewer')
    .optional()
    .default(''),
  issueIdPrefix: z
    .string()
    .trim()
    .min(2, 'Issue ID prefix must be at least 2 characters')
    .max(12, 'Issue ID prefix must be 12 characters or fewer')
    .regex(/^[A-Za-z0-9-]+$/, 'Prefix may only contain letters, numbers and hyphens'),
});

/**
 * Validate the full wizard payload against the database. Shared by the
 * create and update flows. Returns the failing wizard step alongside
 * field errors so the client can jump back to the right place.
 * @param {unknown} payload
 * @returns {Promise<{step: number, errors: Record<string, string>} | {data: object, selections: {hf: string[], risk: string[], action: string[]}, packages: object[]}>}
 */
async function validateProjectPayload(payload, existing = {}) {
  const parsed = projectBasicsSchema.safeParse(payload);
  if (!parsed.success) {
    return { step: 1, errors: collectFieldErrors(parsed.error) };
  }

  const { selections, errors: attributeErrors } = await resolveAttributeSelections(
    {
      hf: payload.hfAttributes ?? [],
      risk: payload.riskAttributes ?? [],
      action: payload.actionAttributes ?? [],
    },
    existing,
  );
  if (Object.keys(attributeErrors).length > 0) {
    return { step: 2, errors: attributeErrors };
  }

  const packageIds = payload.packageIds ?? [];
  const packages = await getPackagesByIds(packageIds);
  if (packages.length !== new Set(packageIds).size) {
    return {
      step: 3,
      errors: { packages: 'One or more selected packages are no longer available.' },
    };
  }

  return { data: parsed.data, selections, packages };
}

/**
 * Map a lean project document (with populated packages) to a plain object
 * with string ids, safe to pass from server to client components.
 * @param {object} project
 * @returns {object}
 */
function toSerializableProject(project) {
  return {
    ...project,
    _id: String(project._id),
    packages: (project.packages ?? []).map((pkg) => ({ ...pkg, _id: String(pkg._id) })),
  };
}

/**
 * List projects the user can see — projects they created plus projects
 * where they are an active team member — newest first, with packages
 * populated.
 * @param {string} clerkUserId
 * @returns {Promise<object[]>}
 */
export async function getProjectsForUser(clerkUserId) {
  await connectToDatabase();
  const memberProjectIds = await ProjectMembership.find({
    user: clerkUserId,
    status: 'active',
  }).distinct('project');
  const projects = await Project.find({
    $or: [{ createdBy: clerkUserId }, { _id: { $in: memberProjectIds } }],
  })
    .sort({ createdAt: -1 })
    .populate('packages', 'packageId description')
    .lean();
  return projects.map(toSerializableProject);
}

/**
 * Fetch a single project the user may access (as owner or active team
 * member), or null.
 * @param {string} clerkUserId
 * @param {string} projectId
 * @returns {Promise<object|null>}
 */
export async function getProjectById(clerkUserId, projectId) {
  if (!mongoose.isValidObjectId(projectId)) return null;
  await connectToDatabase();
  const project = await Project.findById(projectId).populate('packages', 'packageId description').lean();
  if (!project) return null;

  if (project.createdBy !== clerkUserId) {
    const member = await ProjectMembership.exists({
      project: project._id,
      user: clerkUserId,
      status: 'active',
    });
    if (!member) return null;
  }
  return toSerializableProject(project);
}

/**
 * Validate the wizard payload and create the project.
 * @param {string} clerkUserId
 * @param {unknown} payload
 * @returns {Promise<{ok: true, project: object} | {ok: false, step: number, errors: Record<string, string>}>}
 */
export async function createProject(clerkUserId, payload) {
  const validated = await validateProjectPayload(payload);
  if (validated.errors) {
    return { ok: false, step: validated.step, errors: validated.errors };
  }

  const { data, selections, packages } = validated;
  await connectToDatabase();

  const issueIdPrefix = data.issueIdPrefix.toUpperCase();
  const existing = await Project.findOne({ issueIdPrefix }).lean();
  if (existing) {
    return {
      ok: false,
      step: 1,
      errors: { issueIdPrefix: 'This issue ID prefix is already used by another project.' },
    };
  }

  const project = await Project.create({
    ...data,
    issueIdPrefix,
    hfAttributes: selections.hf,
    riskAttributes: selections.risk,
    actionAttributes: selections.action,
    packages: packages.map((pkg) => pkg._id),
    createdBy: clerkUserId,
  });

  return { ok: true, project: project.toObject() };
}

/**
 * Validate the wizard payload and update a project the user may edit
 * (owner or active editor member).
 * @param {string} clerkUserId
 * @param {string} projectId
 * @param {unknown} payload
 * @returns {Promise<{ok: true, project: object} | {ok: false, code: string} | {ok: false, step: number, errors: Record<string, string>}>}
 */
export async function updateProject(clerkUserId, projectId, payload) {
  if (!mongoose.isValidObjectId(projectId)) {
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

  const validated = await validateProjectPayload(payload, {
    hf: project.hfAttributes ?? [],
    risk: project.riskAttributes ?? [],
    action: project.actionAttributes ?? [],
  });
  if (validated.errors) {
    return { ok: false, step: validated.step, errors: validated.errors };
  }

  const { data, selections, packages } = validated;
  const issueIdPrefix = data.issueIdPrefix.toUpperCase();
  const clash = await Project.findOne({ issueIdPrefix, _id: { $ne: project._id } }).lean();
  if (clash) {
    return {
      ok: false,
      step: 1,
      errors: { issueIdPrefix: 'This issue ID prefix is already used by another project.' },
    };
  }

  const updated = await Project.findByIdAndUpdate(
    project._id,
    {
      $set: {
        ...data,
        issueIdPrefix,
        hfAttributes: selections.hf,
        riskAttributes: selections.risk,
        actionAttributes: selections.action,
        packages: packages.map((pkg) => pkg._id),
      },
    },
    { new: true },
  )
    .populate('packages', 'packageId description')
    .lean();

  return { ok: true, project: updated };
}

/** Name for a user in messages, falling back to a neutral label. */
async function displayNameFor(clerkUserId) {
  try {
    const profile = await getUserProfile(clerkUserId);
    return [profile?.firstName, profile?.lastName].filter(Boolean).join(' ').trim() || 'The project owner';
  } catch {
    return 'The project owner';
  }
}

/**
 * How much a project holds, so the owner can see what deleting it removes.
 * Owner only; the caller checks access.
 * @param {string} projectId
 * @returns {Promise<{ issues: number, requirements: number, files: number, comments: number, baselines: number, links: number, members: number, invitations: number, templates: number, imports: number }>}
 */
export async function getProjectDeletionSummary(projectId) {
  await connectToDatabase();
  const id = new mongoose.Types.ObjectId(projectId);
  const [issues, requirements, files, comments, baselines, links, members, invitations, templates, imports] =
    await Promise.all([
      Issue.countDocuments({ project: id }),
      Issue.aggregate([
        { $match: { project: id } },
        { $unwind: '$recommendations' },
        { $unwind: { path: '$recommendations.requirements', preserveNullAndEmptyArrays: false } },
        { $count: 'count' },
      ]).then((rows) => rows[0]?.count ?? 0),
      MediaFile.countDocuments({ project: id }),
      IssueComment.countDocuments({ project: id }),
      ProjectBaseline.countDocuments({ project: id }),
      Link.countDocuments({ project: id }),
      ProjectMembership.countDocuments({ project: id, status: 'active' }),
      ProjectMembership.countDocuments({ project: id, status: 'invited' }),
      IssueTemplate.countDocuments({ project: id }),
      ImportBatch.countDocuments({ project: id }),
    ]);
  return { issues, requirements, files, comments, baselines, links, members, invitations, templates, imports };
}

/**
 * Delete a project and everything that belongs to it: issues, requirements,
 * evidence and import files in storage, links, comments, baselines, templates,
 * notifications, activity log and memberships. Only the owner may delete.
 *
 * Order: stored files first (if that fails, nothing else is touched), then the
 * database records, then the emails. Everyone who had access (active members,
 * pending invitees and the owner) is emailed once the project is gone.
 *
 * Reusable packages are not deleted: they can be attached to other projects.
 *
 * @param {string} clerkUserId
 * @param {string} projectId
 * @returns {Promise<{ok: true, notified: number, notifyFailed: number} | {ok: false, code: string}>}
 */
export async function deleteProject(clerkUserId, projectId) {
  if (!mongoose.isValidObjectId(projectId)) {
    return { ok: false, code: 'not_found' };
  }

  await connectToDatabase();
  const project = await Project.findById(projectId).lean();
  if (!project) {
    return { ok: false, code: 'not_found' };
  }
  if (project.createdBy !== clerkUserId) {
    return { ok: false, code: 'forbidden' };
  }

  const projectObjectId = new mongoose.Types.ObjectId(projectId);

  // Who must hear about it. Captured now, before the membership records go.
  const memberships = await ProjectMembership.find({
    project: projectObjectId,
    status: { $in: ['active', 'invited'] },
  })
    .select('email firstName')
    .lean();
  const recipients = memberships
    .filter((m) => m.email)
    .map((m) => ({ email: m.email, firstName: m.firstName }));
  const owner = await getUserContact(project.createdBy);
  if (owner?.email && !recipients.some((r) => r.email.toLowerCase() === owner.email.toLowerCase())) {
    recipients.push({ email: owner.email, firstName: owner.firstName });
  }
  const deletedByName = await displayNameFor(clerkUserId);
  const deletedAt = new Date().toISOString().slice(0, 10);

  // Remove stored files first. If storage refuses, keep the project so the
  // owner can retry; nothing is left pointing at deleted files.
  const files = await MediaFile.find({ project: projectObjectId }).select('key').lean();
  const uploads = await ImportBatch.find({ project: projectObjectId }).select('key').lean();
  const storedKeys = [...files.map((f) => f.key), ...uploads.map((u) => u.key)];
  if (isR2Configured()) {
    try {
      for (const key of storedKeys) {
        await deleteObject(key);
      }
    } catch (error) {
      console.error('[projects] could not delete stored files, project kept:', error);
      return { ok: false, code: 'storage_failed' };
    }
  }

  await Promise.all([
    Issue.deleteMany({ project: projectObjectId }),
    IssueComment.deleteMany({ project: projectObjectId }),
    IssueTemplate.deleteMany({ project: projectObjectId }),
    Notification.deleteMany({ project: projectObjectId }),
    ProjectBaseline.deleteMany({ project: projectObjectId }),
    AuditEvent.deleteMany({ project: projectObjectId }),
    Link.deleteMany({ project: projectObjectId }),
    MediaFile.deleteMany({ project: projectObjectId }),
    ProjectMembership.deleteMany({ project: projectObjectId }),
    ImportBatch.deleteMany({ project: projectObjectId }),
  ]);

  await Project.findByIdAndDelete(projectObjectId);

  // The project is gone, so it is now safe to tell people.
  const notice = await notifyProjectDeleted({
    recipients,
    projectTitle: project.title,
    deletedByName,
    deletedAt,
  });

  return { ok: true, notified: notice.sent, notifyFailed: notice.failed };
}
