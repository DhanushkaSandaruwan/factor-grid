/**
 * Traceability: every requirement of every issue, with the links and evidence
 * attached to it, and gap flags for what is missing. Pure functions, no I/O.
 */

export const GAP_LABELS = {
  no_owner: 'Issue has no owner',
  no_links: 'No linked HFDR/PSID',
  no_evidence: 'Closed without evidence',
  no_requirements: 'Issue has no requirements',
};

/**
 * @param {{ issues: object[], links: object[] }} input
 *   issues come from getIssuesByProject (serialized); links from getLinksByProject.
 * @returns {{ rows: object[], summary: { requirements: number, withLinks: number, withEvidence: number, gaps: number, issues: number, issuesWithoutRequirements: number } }}
 */
export function buildTraceability({ issues, links }) {
  const linkById = new Map(links.map((link) => [String(link._id), link]));
  const rows = [];
  let issuesWithoutRequirements = 0;

  for (const issue of issues) {
    const requirementCount = (issue.recommendations ?? []).reduce(
      (sum, rec) => sum + (rec.requirements ?? []).length,
      0,
    );
    const issueGaps = [];
    if (!issue.assigneeId && !issue.assignee) issueGaps.push('no_owner');
    if (requirementCount === 0) {
      issuesWithoutRequirements += 1;
      issueGaps.push('no_requirements');
    }

    for (const recommendation of issue.recommendations ?? []) {
      for (const requirement of recommendation.requirements ?? []) {
        const linked = (requirement.linkIds ?? [])
          .map((id) => linkById.get(String(id?._id ?? id)))
          .filter(Boolean)
          .map((link) => ({ code: link.code, doorsId: link.doorsId ?? '', type: link.type ?? '' }));
        const evidenceCount = (requirement.evidence ?? []).length;

        const gaps = [...issueGaps];
        if (linked.length === 0) gaps.push('no_links');
        if (requirement.status === 'closed' && evidenceCount === 0) gaps.push('no_evidence');

        rows.push({
          issueId: issue.issueId,
          issueTitle: issue.title,
          issueStatus: issue.status,
          owner: issue.assignee || '',
          recommendation: recommendation.text,
          requirement: requirement.text,
          requirementStatus: requirement.status,
          links: linked,
          evidenceCount,
          gaps,
        });
      }
    }
  }

  const withLinks = rows.filter((row) => row.links.length > 0).length;
  const withEvidence = rows.filter((row) => row.evidenceCount > 0).length;
  const gaps = rows.filter((row) => row.gaps.length > 0).length;
  return {
    rows,
    summary: {
      requirements: rows.length,
      withLinks,
      withEvidence,
      gaps,
      issues: issues.length,
      issuesWithoutRequirements,
    },
  };
}
