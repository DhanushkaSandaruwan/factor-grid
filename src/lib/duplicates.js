/**
 * Finds existing issues whose titles look like a new one. Pure functions.
 * This only suggests matches; it never blocks saving.
 */

const SMALL_WORDS = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'on', 'of', 'a', 'an', 'to', 'in', 'is', 'are']);

/**
 * Meaningful words in a title, lower-cased, without very short or common words.
 * @param {string} title
 * @returns {Set<string>}
 */
export function titleWords(title) {
  return new Set(
    String(title ?? '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 2 && !SMALL_WORDS.has(word)),
  );
}

/**
 * Existing issues that share at least two meaningful words with the title,
 * and most of the shorter title's words. Best match first.
 * @param {string} title
 * @param {{ issueId: string, title: string }[]} existing
 * @param {{ limit?: number }} [options]
 * @returns {{ issueId: string, title: string }[]}
 */
export function findSimilarTitles(title, existing, { limit = 3 } = {}) {
  const words = titleWords(title);
  if (words.size < 2) return [];

  const scored = [];
  for (const issue of existing) {
    const other = titleWords(issue.title);
    if (other.size === 0) continue;
    let shared = 0;
    for (const word of words) if (other.has(word)) shared += 1;
    const ratio = shared / Math.min(words.size, other.size);
    if (shared >= 2 && ratio >= 0.6) scored.push({ issue, ratio });
  }
  return scored
    .sort((a, b) => b.ratio - a.ratio || a.issue.issueId.localeCompare(b.issue.issueId))
    .slice(0, limit)
    .map((entry) => entry.issue);
}
