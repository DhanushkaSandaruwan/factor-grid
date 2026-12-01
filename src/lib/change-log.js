/**
 * Field-level change tracking for issues. Each change records the field, its
 * label, and the value before and after, so the history can show exactly what
 * changed. Pure functions, no I/O.
 */

/** Labels for the tracked fields, shown in history and emails. */
export const TRACKED_FIELD_LABELS = {
  title: 'Title',
  source: 'Source',
  description: 'Description',
  consequences: 'Consequences',
  packages: 'Packages',
  standards: 'Standards',
  issueType: 'Issue type',
  status: 'Status',
  assignee: 'Assignee',
  dueDate: 'Due date',
};

/** Longest value kept per side of a change. Long text is cut to this length. */
const MAX_VALUE_LENGTH = 500;

const STATUS_LABELS = { open: 'Open', closed: 'Closed', transferred: 'Transferred' };

/**
 * Normalise a value for display and comparison.
 * @param {string} field
 * @param {unknown} value
 * @returns {string}
 */
export function formatChangeValue(field, value) {
  if (value === null || value === undefined || value === '') return '';
  if (field === 'dueDate') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
  }
  if (field === 'status') return STATUS_LABELS[value] ?? String(value);
  if (Array.isArray(value)) return value.map((item) => String(item)).sort().join(', ');
  return String(value).slice(0, MAX_VALUE_LENGTH);
}

/**
 * Compare two snapshots of the tracked fields and list what changed.
 * @param {Record<string, unknown>} before
 * @param {Record<string, unknown>} after
 * @returns {{ field: string, label: string, from: string, to: string }[]}
 */
export function diffChanges(before, after) {
  const changes = [];
  for (const [field, label] of Object.entries(TRACKED_FIELD_LABELS)) {
    if (!(field in after) && !(field in before)) continue;
    const from = formatChangeValue(field, before[field]);
    const to = formatChangeValue(field, after[field]);
    if (from !== to) changes.push({ field, label, from, to });
  }
  return changes;
}

/**
 * One-line summary of a list of changes, used as the activity-log text.
 * @param {{ label: string, from: string, to: string }[]} changes
 * @returns {string}
 */
export function summarizeChanges(changes) {
  if (changes.length === 0) return 'No change';
  return changes
    .map((change) => {
      const from = change.from || 'empty';
      const to = change.to || 'empty';
      return `${change.label}: ${from} → ${to}`;
    })
    .join('; ');
}
