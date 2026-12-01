/**
 * "My work" grouping and similar-title matching. Pure functions, no I/O.
 */

/** Issues due within this many days are "due soon". */
export const DUE_SOON_WINDOW_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (date) => new Date(new Date(date).toISOString().slice(0, 10));

/**
 * Split an assignee's open issues into overdue, due soon, and everything else.
 * Each group is sorted by due date (no due date last). Closed issues are only counted.
 * @param {{ _id: string, dueDate: string|Date|null, status: string }[]} issues
 * @param {Date} [now]
 * @returns {{ overdue: object[], dueSoon: object[], later: object[], closedCount: number }}
 */
export function groupMyWork(issues, now = new Date()) {
  const today = startOfDay(now).getTime();
  const soon = today + DUE_SOON_WINDOW_DAYS * DAY_MS;
  const groups = { overdue: [], dueSoon: [], later: [], closedCount: 0 };

  for (const issue of issues) {
    if (issue.status !== 'open') {
      groups.closedCount += 1;
      continue;
    }
    if (!issue.dueDate) {
      groups.later.push(issue);
      continue;
    }
    const due = startOfDay(issue.dueDate).getTime();
    if (due < today) groups.overdue.push(issue);
    else if (due <= soon) groups.dueSoon.push(issue);
    else groups.later.push(issue);
  }

  const byDue = (a, b) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  };
  groups.overdue.sort(byDue);
  groups.dueSoon.sort(byDue);
  groups.later.sort(byDue);
  return groups;
}
