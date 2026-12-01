import mongoose from 'mongoose';

/**
 * A named filter combination on a project's Issue Registry, kept by one person
 * for their own use. Other people in the project do not see it.
 */
const savedFilterViewSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    owner: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    filters: {
      status: { type: String, default: 'all' },
      type: { type: String, default: 'all' },
      packageId: { type: String, default: 'all' },
    },
  },
  { timestamps: true, collection: 'saved_filter_views' },
);

savedFilterViewSchema.index({ project: 1, owner: 1, name: 1 }, { unique: true });

export const SavedFilterView =
  mongoose.models.SavedFilterView || mongoose.model('SavedFilterView', savedFilterViewSchema);
