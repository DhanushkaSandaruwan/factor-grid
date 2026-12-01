import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db';
import { ProjectMembership } from '@/models/project-membership';
import { MediaFile } from '@/models/media-file';
import { ImportBatch } from '@/models/import-batch';
import { getIssueStatsByProject } from './issue-service';

/**
 * Active member counts and stored file counts for a set of projects, keyed by
 * project id. Used by the comparison page.
 * @param {string[]} projectIds
 * @returns {Promise<{ members: Record<string, number>, files: Record<string, number> }>}
 */
export async function getComparisonExtras(projectIds) {
  const valid = projectIds.filter((id) => mongoose.isValidObjectId(id));
  if (valid.length === 0) return { members: {}, files: {} };
  await connectToDatabase();
  const objectIds = valid.map((id) => new mongoose.Types.ObjectId(id));

  const [memberRows, fileRows, importRows] = await Promise.all([
    ProjectMembership.aggregate([
      { $match: { project: { $in: objectIds }, status: 'active' } },
      { $group: { _id: '$project', count: { $sum: 1 } } },
    ]),
    MediaFile.aggregate([
      { $match: { project: { $in: objectIds } } },
      { $group: { _id: '$project', count: { $sum: 1 } } },
    ]),
    ImportBatch.aggregate([
      { $match: { project: { $in: objectIds } } },
      { $group: { _id: '$project', count: { $sum: 1 } } },
    ]),
  ]);

  const toMap = (rows) => Object.fromEntries(rows.map((row) => [String(row._id), row.count]));
  const importsById = toMap(importRows);
  const filesById = toMap(fileRows);
  const files = Object.fromEntries(
    valid.map((id) => [id, (filesById[id] ?? 0) + (importsById[id] ?? 0)]),
  );
  return { members: toMap(memberRows), files };
}

export { getIssueStatsByProject };
