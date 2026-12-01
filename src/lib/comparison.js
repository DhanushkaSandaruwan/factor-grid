/**
 * Project comparison: builds one row per project from the numbers we already
 * have. Pure functions, no I/O.
 */

export const MAX_COMPARED_PROJECTS = 4;

/**
 * @param {{ _id: string, title: string, client: string, issueIdPrefix: string, hfAttributes?: unknown[], riskAttributes?: unknown[], actionAttributes?: unknown[], packages?: unknown[] }[]} projects
 * @param {Record<string, { total: number, open: number, closed: number, transferred: number, recommendations: number, requirements: number }>} stats
 * @param {Record<string, number>} members - active members per project id (owner not included)
 * @param {Record<string, number>} files - evidence and import files per project id
 * @returns {object[]} rows in the order given
 */
export function buildComparisonRows(projects, stats = {}, members = {}, files = {}) {
  return projects.map((project) => {
    const id = String(project._id);
    const s = stats[id] ?? { total: 0, open: 0, closed: 0, transferred: 0, recommendations: 0, requirements: 0 };
    const closedPercent = s.total > 0 ? Math.round((s.closed / s.total) * 100) : 0;
    return {
      id,
      title: project.title,
      client: project.client,
      prefix: project.issueIdPrefix,
      hf: project.hfAttributes?.length ?? 0,
      risk: project.riskAttributes?.length ?? 0,
      action: project.actionAttributes?.length ?? 0,
      packages: project.packages?.length ?? 0,
      team: (members[id] ?? 0) + 1,
      issues: s.total,
      open: s.open,
      closed: s.closed,
      closedPercent,
      recommendations: s.recommendations,
      requirements: s.requirements,
      files: files[id] ?? 0,
    };
  });
}

/**
 * Read the comparison ids from a query value: unique, valid-looking, and at most four.
 * @param {string | string[] | undefined} value
 * @param {string[]} allowedIds - ids of projects the person can see
 * @returns {string[]}
 */
export function pickComparedIds(value, allowedIds) {
  const raw = Array.isArray(value) ? value.join(',') : String(value ?? '');
  const allowed = new Set(allowedIds.map(String));
  const picked = [...new Set(raw.split(',').map((id) => id.trim()).filter(Boolean))].filter((id) => allowed.has(id));
  return picked.slice(0, MAX_COMPARED_PROJECTS);
}
