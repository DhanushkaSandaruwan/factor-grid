import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db';
import { Issue } from '@/models/issue';
import { Project } from '@/models/project';
import { ProjectMembership } from '@/models/project-membership';

/**
 * Open and recent issues assigned to one person across every project they can
 * see (owned, or active member). Projects they can no longer see are left out.
 * @param {string} clerkUserId
 * @returns {Promise<{ _id: string, issueId: string, title: string, status: string, dueDate: string|null, projectId: string, projectTitle: string, projectPrefix: string }[]>}
 */
export async function getMyWork(clerkUserId) {
  if (!clerkUserId) return [];
  await connectToDatabase();

  const [owned, memberOf] = await Promise.all([
    Project.find({ createdBy: clerkUserId }).select('_id').lean(),
    ProjectMembership.find({ user: clerkUserId, status: 'active' }).distinct('project'),
  ]);
  const projectIds = [...new Set([...owned.map((p) => String(p._id)), ...memberOf.map(String)])]
    .filter((id) => mongoose.isValidObjectId(id))
    .map((id) => new mongoose.Types.ObjectId(id));
  if (projectIds.length === 0) return [];

  const [issues, projects] = await Promise.all([
    Issue.find({ assigneeId: clerkUserId, project: { $in: projectIds } })
      .select('issueId title status dueDate project')
      .lean(),
    Project.find({ _id: { $in: projectIds } }).select('title issueIdPrefix').lean(),
  ]);
  const titles = new Map(projects.map((p) => [String(p._id), p]));

  return issues
    .filter((issue) => titles.has(String(issue.project)))
    .map((issue) => {
      const project = titles.get(String(issue.project));
      return {
        _id: String(issue._id),
        issueId: issue.issueId,
        title: issue.title,
        status: issue.status,
        dueDate: issue.dueDate ? new Date(issue.dueDate).toISOString() : null,
        projectId: String(issue.project),
        projectTitle: project.title,
        projectPrefix: project.issueIdPrefix,
      };
    });
}
