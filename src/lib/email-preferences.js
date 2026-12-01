/**
 * Email preferences: which optional emails a person wants. Pure rules, no I/O.
 *
 * Invitations and "project deleted" notices are always sent, because they
 * tell people about their access. Everything else can be turned off.
 */

/** The optional email groups a person can switch off, with plain labels. */
export const EMAIL_PREFERENCES = [
  {
    key: 'mention',
    label: 'Mentions',
    description: 'Someone mentions you in a comment with @.',
  },
  {
    key: 'assigned',
    label: 'Issue assigned to you',
    description: 'An issue is assigned to you.',
  },
  {
    key: 'status',
    label: 'Status changes',
    description: 'An issue you are responsible for is closed, reopened or moved.',
  },
  {
    key: 'reminders',
    label: 'Due date reminders',
    description: 'A daily email about your issues that are overdue or due soon.',
  },
  {
    key: 'digest',
    label: 'Weekly digest',
    description: 'A Monday summary of new, closed and overdue issues in your projects.',
  },
];

/** Every optional email is on until the person turns it off. */
export const DEFAULT_EMAIL_PREFERENCES = Object.freeze(
  Object.fromEntries(EMAIL_PREFERENCES.map((p) => [p.key, true])),
);

/** Which preference controls each automatic email category. */
export const PREFERENCE_FOR_CATEGORY = {
  mention: 'mention',
  assigned: 'assigned',
  status_changed: 'status',
  due_reminder: 'reminders',
  weekly_digest: 'digest',
};

/**
 * Fill in missing values from the defaults, so an older profile still works.
 * @param {Record<string, unknown> | null | undefined} raw
 * @returns {Record<string, boolean>}
 */
export function normalizeEmailPreferences(raw) {
  const result = { ...DEFAULT_EMAIL_PREFERENCES };
  for (const key of Object.keys(DEFAULT_EMAIL_PREFERENCES)) {
    if (typeof raw?.[key] === 'boolean') result[key] = raw[key];
  }
  return result;
}

/**
 * Should an email of this category be sent to this person?
 * Categories with no preference (invitations, project deletion) always send.
 * @param {Record<string, boolean>} preferences
 * @param {string} category
 * @returns {boolean}
 */
export function isEmailCategoryEnabled(preferences, category) {
  const key = PREFERENCE_FOR_CATEGORY[category];
  if (!key) return true;
  return normalizeEmailPreferences(preferences)[key] !== false;
}

/**
 * Check a settings update from the client. Only the known keys with true or
 * false values are accepted.
 * @param {unknown} body
 * @returns {{ ok: true, values: Record<string, boolean> } | { ok: false, error: string }}
 */
export function validateEmailPreferencesPatch(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'Send an object of preferences.' };
  }
  const values = {};
  for (const [key, value] of Object.entries(body)) {
    if (!(key in DEFAULT_EMAIL_PREFERENCES)) return { ok: false, error: `Unknown preference: ${key}` };
    if (typeof value !== 'boolean') return { ok: false, error: `${key} must be on or off.` };
    values[key] = value;
  }
  if (Object.keys(values).length === 0) return { ok: false, error: 'Nothing to change.' };
  return { ok: true, values };
}
