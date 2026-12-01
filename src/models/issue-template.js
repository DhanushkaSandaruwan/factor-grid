import mongoose from 'mongoose';

/**
 * Reusable starting point for new issues in one project. Applying a template
 * pre-fills the Add Issue form; it does not create an issue by itself.
 */
const issueTemplateSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    title: { type: String, trim: true, maxlength: 200, default: '' },
    source: { type: String, trim: true, maxlength: 200, default: '' },
    description: { type: String, trim: true, maxlength: 4000, default: '' },
    consequences: { type: String, trim: true, maxlength: 2000, default: '' },
    standards: { type: [String], default: [] },
    createdBy: { type: String, required: true },
  },
  { timestamps: true, collection: 'issue_templates' },
);

issueTemplateSchema.index({ project: 1, name: 1 }, { unique: true });

export const IssueTemplate =
  mongoose.models.IssueTemplate || mongoose.model('IssueTemplate', issueTemplateSchema);
