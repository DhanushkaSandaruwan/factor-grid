import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db';
import { SavedFilterView } from '@/models/saved-filter-view';
import { validateSavedView } from '@/lib/saved-views';

const serialize = (view) => ({
  _id: String(view._id),
  name: view.name,
  filters: view.filters,
});

/** The person's own saved views for one project, by name. */
export async function listSavedViews(projectId, owner) {
  if (!mongoose.isValidObjectId(projectId)) return [];
  await connectToDatabase();
  const views = await SavedFilterView.find({ project: projectId, owner }).sort({ name: 1 }).lean();
  return views.map(serialize);
}

/** @returns {Promise<{ok: true, view: object} | {ok: false, error: string, code?: string}>} */
export async function createSavedView(projectId, owner, payload) {
  const checked = validateSavedView(payload);
  if (!checked.ok) return { ok: false, error: checked.error };
  await connectToDatabase();
  try {
    const view = await SavedFilterView.create({
      project: projectId,
      owner,
      name: checked.name,
      filters: checked.filters,
    });
    return { ok: true, view: serialize(view.toObject()) };
  } catch (error) {
    if (error?.code === 11000) {
      return { ok: false, error: 'You already have a view with this name.', code: 'duplicate' };
    }
    throw error;
  }
}

/** @returns {Promise<boolean>} true when the view was deleted */
export async function deleteSavedView(projectId, owner, viewId) {
  if (!mongoose.isValidObjectId(viewId)) return false;
  await connectToDatabase();
  const result = await SavedFilterView.deleteOne({ _id: viewId, project: projectId, owner });
  return result.deletedCount === 1;
}
