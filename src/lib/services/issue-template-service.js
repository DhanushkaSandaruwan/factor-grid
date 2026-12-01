import mongoose from 'mongoose';
import { z } from 'zod';
import { connectToDatabase } from '@/lib/db';
import { IssueTemplate } from '@/models/issue-template';
import { normalizeStandards } from '@/lib/standards';
import { collectFieldErrors } from './validation-utils';

/** Templates pre-fill the Add Issue form. They do not create issues. */
const templateSchema = z.object({
  name: z.string().trim().min(1, 'Template name is required').max(100, 'Name must be 100 characters or fewer'),
  title: z.string().trim().max(200, 'Title must be 200 characters or fewer').optional().default(''),
  source: z.string().trim().max(200, 'Source must be 200 characters or fewer').optional().default(''),
  description: z.string().trim().max(4000, 'Description must be 4000 characters or fewer').optional().default(''),
  consequences: z.string().trim().max(2000, 'Consequences must be 2000 characters or fewer').optional().default(''),
  standards: z.union([z.array(z.string()), z.string()]).optional().default([]),
});

function serialize(template) {
  return {
    _id: String(template._id),
    name: template.name,
    title: template.title ?? '',
    source: template.source ?? '',
    description: template.description ?? '',
    consequences: template.consequences ?? '',
    standards: template.standards ?? [],
  };
}

/** Templates for a project, by name. */
export async function listTemplates(projectId) {
  if (!mongoose.isValidObjectId(projectId)) return [];
  await connectToDatabase();
  const templates = await IssueTemplate.find({ project: projectId }).sort({ name: 1 }).lean();
  return templates.map(serialize);
}

/**
 * @returns {Promise<{ok: true, template: object} | {ok: false, errors: Record<string, string>}>}
 */
export async function createTemplate(projectId, userId, payload) {
  const parsed = templateSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, errors: collectFieldErrors(parsed.error) };

  const standards = normalizeStandards(parsed.data.standards);
  if (standards.error) return { ok: false, errors: { standards: standards.error } };

  await connectToDatabase();
  try {
    const template = await IssueTemplate.create({
      project: projectId,
      name: parsed.data.name,
      title: parsed.data.title,
      source: parsed.data.source,
      description: parsed.data.description,
      consequences: parsed.data.consequences,
      standards: standards.standards,
      createdBy: userId,
    });
    return { ok: true, template: serialize(template.toObject()) };
  } catch (error) {
    if (error?.code === 11000) {
      return { ok: false, errors: { name: 'A template with this name already exists in this project.' } };
    }
    throw error;
  }
}

/** @returns {Promise<boolean>} true when a template was deleted */
export async function deleteTemplate(projectId, templateId) {
  if (!mongoose.isValidObjectId(projectId) || !mongoose.isValidObjectId(templateId)) return false;
  await connectToDatabase();
  const result = await IssueTemplate.deleteOne({ _id: templateId, project: projectId });
  return result.deletedCount === 1;
}
