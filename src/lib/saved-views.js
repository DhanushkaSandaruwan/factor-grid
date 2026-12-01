/**
 * Saved registry filter views: validation rules. Pure functions, no I/O.
 */

export const MAX_VIEW_NAME = 60;

const STATUSES = ['all', 'open', 'closed', 'transferred'];
const TYPES = ['all', 'usability', 'safety', 'both'];

/**
 * Check a filter combination. The package must be "all" or an ObjectId string.
 * @param {unknown} filters
 * @returns {{ ok: true, filters: { status: string, type: string, packageId: string } } | { ok: false, error: string }}
 */
export function validateViewFilters(filters) {
  const status = filters?.status ?? 'all';
  const type = filters?.type ?? 'all';
  const packageId = filters?.packageId ?? 'all';
  if (!STATUSES.includes(status)) return { ok: false, error: 'Choose a valid status filter.' };
  if (!TYPES.includes(type)) return { ok: false, error: 'Choose a valid type filter.' };
  if (packageId !== 'all' && !/^[0-9a-f]{24}$/i.test(String(packageId))) {
    return { ok: false, error: 'Choose a valid package filter.' };
  }
  return { ok: true, filters: { status, type, packageId: String(packageId) } };
}

/**
 * Check a new view's name and filters.
 * @param {unknown} payload
 * @returns {{ ok: true, name: string, filters: object } | { ok: false, error: string }}
 */
export function validateSavedView(payload) {
  const name = String(payload?.name ?? '').trim().replace(/\s+/g, ' ');
  if (!name) return { ok: false, error: 'Enter a name for the view.' };
  if (name.length > MAX_VIEW_NAME) return { ok: false, error: `The name must be ${MAX_VIEW_NAME} characters or fewer.` };
  const filters = validateViewFilters(payload?.filters);
  if (!filters.ok) return filters;
  return { ok: true, name, filters: filters.filters };
}
