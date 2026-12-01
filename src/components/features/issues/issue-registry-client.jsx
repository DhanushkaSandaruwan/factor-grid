'use client';

import { useMemo, useState } from 'react';
import { IssueList } from './issue-list';
import { IssueDetailsColumn } from './issue-details-column';
import { IssueRecommendationsPanel } from './issue-recommendations-panel';
import { IssueRequirementsPanel } from './issue-requirements-panel';
import { IssueAttributesPanel } from './issue-attributes-panel';
import { AddIssueDialog } from './add-issue-dialog';
import { RegistryToolbar } from './registry-toolbar';
import { BulkActionBar } from './bulk-action-bar';

const DEFAULT_FILTERS = { status: 'all', type: 'all', packageId: 'all' };

/**
 * Client component — receives server-fetched data as props, manages selected
 * issue state, issue list filters and the selected recommendation, and
 * composes the registry layout (toolbar + three-column body).
 *
 * The body scrolls horizontally on narrower screens instead of clipping its
 * columns, so every panel stays reachable.
 *
 * @param {{ projectId: string, projectTitle: string, issueIdPrefix: string, initialIssues: object[], initialLinks: object[], projectPackages: object[], riskAttributes: string[], actionAttributes: string[], actionValueOptions: Record<string, string[]> }} props
 */
export function IssueRegistryClient({
  projectId,
  projectTitle,
  issueIdPrefix,
  canEdit = true,
  people = [],
  initialIssues,
  initialLinks,
  projectPackages,
  hfAttributes,
  riskAttributes,
  actionAttributes,
  actionValueOptions,
}) {
  const [issues, setIssues] = useState(initialIssues);
  const [links, setLinks] = useState(initialLinks);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [selectedRecommendationId, setSelectedRecommendationId] = useState(null);
  // Issues ticked for a bulk change (editors only).
  const [checkedIds, setCheckedIds] = useState(() => new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkMessage, setBulkMessage] = useState('');

  // Next display ID derived from state so it advances after each creation.
  const nextIssueId = useMemo(() => {
    const maxNumber = issues.reduce((max, issue) => Math.max(max, issue.issueNumber ?? 0), 0);
    return `${issueIdPrefix}-${String(maxNumber + 1).padStart(3, '0')}`;
  }, [issues, issueIdPrefix]);

  // Distinct sources already used on this project's issues, offered as
  // suggestions in the Add Issue dialog (users can still type a new one).
  const existingSources = useMemo(() => {
    const unique = new Set();
    for (const issue of issues) {
      const source = (issue.source ?? '').trim();
      if (source) unique.add(source);
    }
    return [...unique].sort((a, b) => a.localeCompare(b));
  }, [issues]);

  // Compact list of issue IDs and titles, for the duplicate-title check.
  const issueSummaries = useMemo(
    () => issues.map((issue) => ({ issueId: issue.issueId, title: issue.title })),
    [issues],
  );

  // Standards already used on this project's issues, offered as suggestions.
  const existingStandards = useMemo(() => {
    const unique = new Map();
    for (const issue of issues) {
      for (const standard of issue.standards ?? []) {
        const key = standard.toLowerCase();
        if (!unique.has(key)) unique.set(key, standard);
      }
    }
    return [...unique.values()].sort((a, b) => a.localeCompare(b));
  }, [issues]);

  // Issues visible in the list after applying the toolbar filters.
  const filteredIssues = useMemo(() => {
    const packageFilter = filters.packageId;
    return issues.filter((issue) => {
      if (filters.status !== 'all' && issue.status !== filters.status) return false;
      if (filters.type !== 'all' && (issue.issueType ?? '') !== filters.type) return false;
      if (
        packageFilter !== 'all' &&
        !(issue.packages ?? []).some((pkg) =>
          typeof pkg === 'object' ? pkg._id === packageFilter : String(pkg) === packageFilter,
        )
      ) {
        return false;
      }
      return true;
    });
  }, [issues, filters]);

  function handleSelectIssue(issue) {
    const isDeselect = selectedIssue?._id === issue._id;
    setSelectedIssue(isDeselect ? null : issue);
    // Default to the issue's first recommendation so its requirements load.
    setSelectedRecommendationId(isDeselect ? null : (issue.recommendations?.[0]?._id ?? null));
  }

  function toggleChecked(issueId) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(issueId)) next.delete(issueId);
      else next.add(issueId);
      return next;
    });
  }

  async function applyBulk(action, value) {
    const issueIds = [...checkedIds];
    if (issueIds.length === 0) return;
    setBulkBusy(true);
    setBulkMessage('');
    try {
      const res = await fetch(`/api/projects/${projectId}/issues/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issueIds, action, value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBulkMessage(data.errors ? Object.values(data.errors).join(' ') : data.error ?? 'Bulk change failed.');
        return;
      }
      const updated = new Map((data.issues ?? []).map((issue) => [issue._id, issue]));
      setIssues((prev) => prev.map((issue) => updated.get(issue._id) ?? issue));
      setSelectedIssue((prev) => (prev && updated.has(prev._id) ? updated.get(prev._id) : prev));
      setCheckedIds(new Set((data.failed ?? []).map((f) => f.issueId)));
      const failed = data.failed?.length ?? 0;
      setBulkMessage(
        failed
          ? `${data.updatedCount} updated. ${failed} could not be changed: ${data.failed[0].error}`
          : `${data.updatedCount} issue(s) updated.`,
      );
    } catch {
      setBulkMessage('Bulk change failed. Please try again.');
    } finally {
      setBulkBusy(false);
    }
  }

  /** Remove a deleted issue from the list, the links and the selection. */
  function handleIssueDeleted(issueId) {
    setIssues((prev) => prev.filter((issue) => issue._id !== issueId));
    setLinks((prev) => prev.map((link) => ({ ...link, issueIds: (link.issueIds ?? []).filter((id) => id !== issueId) })));
    setCheckedIds((prev) => {
      const next = new Set(prev);
      next.delete(issueId);
      return next;
    });
    setSelectedIssue(null);
    setSelectedRecommendationId(null);
  }

  function handleIssueCreated(issue) {
    setIssues((prev) => [issue, ...prev]);
  }

  function handleIssueUpdated(updatedIssue) {
    setIssues((prev) => prev.map((i) => (i._id === updatedIssue._id ? updatedIssue : i)));
    setSelectedIssue(updatedIssue);
    // Keep the recommendation selection valid: preserve it when the
    // recommendation still exists, otherwise fall back to the first one.
    setSelectedRecommendationId((prev) => {
      const recs = updatedIssue.recommendations ?? [];
      return recs.some((rec) => rec._id === prev) ? prev : (recs[0]?._id ?? null);
    });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {!canEdit && (
        <div className="bg-muted/60 text-muted-foreground border-border/70 border-b px-5 py-1.5 text-xs">
          Read-only access — you can review this registry, but only the project owner or an editor can make
          changes.
        </div>
      )}
      {/* Only the editing areas are disabled for read-only users. Filters, export,
          discussion and history stay available to everyone. */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <RegistryToolbar
          projectId={projectId}
          issues={issues}
          projectPackages={projectPackages}
          filters={filters}
          onFiltersChange={setFilters}
        />

        <div className="scrollbar-refined flex min-h-0 flex-1 overflow-x-auto">
          <div className="flex min-h-0 min-w-[62rem] flex-1">
            {/* Left column — action bar + scrollable issue list */}
            <div className="border-border/70 bg-card flex w-[19rem] shrink-0 flex-col border-r">
              <div className="border-border/70 flex items-center justify-between gap-3 border-b px-4 py-3">
                <div className="min-w-0">
                  <p className="eyebrow">Issues</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    <span className="text-foreground font-mono font-semibold tabular-nums">
                      {filteredIssues.length}
                    </span>{' '}
                    of {issues.length} registered
                  </p>
                </div>
                {canEdit && (
                  <AddIssueDialog
                    projectId={projectId}
                    projectPackages={projectPackages}
                    nextIssueId={nextIssueId}
                    existingSources={existingSources}
                    existingStandards={existingStandards}
                    existingIssues={issueSummaries}
                    onIssueCreated={handleIssueCreated}
                  />
                )}
              </div>

              {canEdit && (
                <BulkActionBar
                  count={checkedIds.size}
                  people={people}
                  busy={bulkBusy}
                  onApply={applyBulk}
                  onClear={() => setCheckedIds(new Set())}
                />
              )}
              {canEdit && bulkMessage && (
                <p role="status" className="text-muted-foreground border-border/70 border-b px-4 py-2 text-xs">
                  {bulkMessage}
                </p>
              )}

              <div className="scrollbar-refined flex-1 overflow-y-auto">
                <IssueList
                  issues={filteredIssues}
                  selectedIssue={selectedIssue}
                  onSelectIssue={handleSelectIssue}
                  selectable={canEdit}
                  selectedIds={checkedIds}
                  onToggleCheck={toggleChecked}
                />
              </div>
            </div>

            {/* Middle column — type, Description & Consequences of the selected issue */}
            <div className="border-border/70 bg-card flex w-[19rem] shrink-0 flex-col border-r">
              <IssueDetailsColumn
                issue={selectedIssue}
                people={people}
                projectId={projectId}
                projectPackages={projectPackages}
                canEdit={canEdit}
                onIssueUpdated={handleIssueUpdated}
                onIssueDeleted={handleIssueDeleted}
              />
            </div>

            {/* Right column — recommendations & requirements above the attributes cards */}
            <div className="bg-card/60 flex min-w-0 flex-1 flex-col">
              {selectedIssue ? (
                <div className="flex min-h-0 flex-1">
                  <div className="border-border/70 flex w-60 shrink-0 flex-col border-r">
                    <fieldset disabled={!canEdit} className="contents">
                      <IssueRecommendationsPanel
                        projectId={projectId}
                        issueId={selectedIssue._id}
                        recommendations={selectedIssue.recommendations ?? []}
                        selectedRecommendationId={selectedRecommendationId}
                        onSelectRecommendation={setSelectedRecommendationId}
                        onIssueUpdated={handleIssueUpdated}
                      />
                    </fieldset>
                  </div>

                  <IssueRequirementsPanel
                      projectId={projectId}
                      issueId={selectedIssue._id}
                      recommendations={selectedIssue.recommendations ?? []}
                      links={links}
                      projectPackages={projectPackages}
                      projectIssues={issues}
                      selectedRecommendationId={selectedRecommendationId}
                      onIssueUpdated={handleIssueUpdated}
                    onLinksChanged={setLinks}
                    canEdit={canEdit}
                  />
                </div>
              ) : (
                <div className="flex flex-1 items-center justify-center">
                  <div className="px-6 text-center">
                    <p className="text-foreground text-sm font-medium">No issue selected</p>
                    <p className="text-muted-foreground mt-1 max-w-xs text-xs leading-relaxed">
                      Select an issue from the list to manage its recommendations, requirements and
                      attributes.
                    </p>
                  </div>
                </div>
              )}
              {selectedIssue && (
                <fieldset disabled={!canEdit} className="contents">
                  <IssueAttributesPanel
                    key={selectedIssue._id}
                    projectId={projectId}
                    issueId={selectedIssue._id}
                    hfAttributes={hfAttributes}
                    riskAttributes={riskAttributes}
                    actionAttributes={actionAttributes}
                    actionValueOptions={actionValueOptions}
                    initialHfValues={selectedIssue.hfAttributeValues ?? {}}
                    initialRiskValues={selectedIssue.riskAttributeValues ?? {}}
                    initialActionValues={selectedIssue.actionAttributeValues ?? {}}
                  />
                </fieldset>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
