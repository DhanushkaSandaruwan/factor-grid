/**
 * Dashboard project list: search and sort rules. Pure functions, no I/O.
 */

export const PROJECT_SORTS = [
  { id: 'newest', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'title', label: 'Title A–Z' },
  { id: 'open', label: 'Most open issues' },
];

/** Text used when searching one project. */
function searchText(project) {
  return [project.title, project.client, project.issueIdPrefix, project.description]
    .map((part) => String(part ?? ''))
    .join(' ')
    .toLowerCase();
}

/**
 * Keep the projects that match every word of the query, then sort them.
 * @param {object[]} projects
 * @param {{ query?: string, sort?: string }} options
 * @param {Record<string, { open?: number }>} issueStats - keyed by project id
 * @returns {object[]}
 */
export function filterAndSortProjects(projects, { query = '', sort = 'newest' } = {}, issueStats = {}) {
  const words = String(query).toLowerCase().split(/\s+/).filter(Boolean);
  const matching = projects.filter((project) => {
    const text = searchText(project);
    return words.every((word) => text.includes(word));
  });

  const byTitle = (a, b) => String(a.title).localeCompare(String(b.title));
  const byCreated = (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  const byOpen = (a, b) =>
    (issueStats[String(b._id)]?.open ?? 0) - (issueStats[String(a._id)]?.open ?? 0) || byTitle(a, b);

  const comparators = {
    newest: (a, b) => byCreated(b, a),
    oldest: byCreated,
    title: byTitle,
    open: byOpen,
  };
  return [...matching].sort(comparators[sort] ?? comparators.newest);
}
