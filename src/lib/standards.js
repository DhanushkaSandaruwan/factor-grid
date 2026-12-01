/**
 * Standards tags on an issue, for example "ISO 9241-210 §6.2" or
 * "MIL-STD-1472 5.4.2". Stored as plain strings and matched case-insensitively
 * when de-duplicating.
 */

export const MAX_STANDARDS_PER_ISSUE = 20;
export const MAX_STANDARD_LENGTH = 120;

/**
 * Trim, drop blanks, remove case-insensitive duplicates (keeping the first
 * spelling), and enforce the size limits.
 * @param {unknown} input - array of strings, or a comma-separated string
 * @returns {{ standards: string[], error?: string }}
 */
export function normalizeStandards(input) {
  const list = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];

  const seen = new Set();
  const standards = [];
  for (const raw of list) {
    const value = String(raw ?? '').trim().replace(/\s+/g, ' ');
    if (!value) continue;
    if (value.length > MAX_STANDARD_LENGTH) {
      return { standards: [], error: `Each standard must be ${MAX_STANDARD_LENGTH} characters or fewer.` };
    }
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    standards.push(value);
  }

  if (standards.length > MAX_STANDARDS_PER_ISSUE) {
    return {
      standards: [],
      error: `An issue can have at most ${MAX_STANDARDS_PER_ISSUE} standards.`,
    };
  }
  return { standards };
}
