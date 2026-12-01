'use client';

import { useMemo } from 'react';
import { Download, X } from 'lucide-react';
import { BackButton } from '@/components/features/projects/back-button';
import { Button, buttonVariants } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { cn } from 'cn';
import { SavedViewsControl } from './saved-views-control';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
];

const TYPE_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'usability', label: 'Usability' },
  { value: 'safety', label: 'Safety' },
  { value: 'both', label: 'Both' },
];

/** A compact group of figures for one kind of item, on a single line. */
function StatGroup({ title, children }) {
  return (
    <div className="bg-card ring-foreground/[0.06] shadow-soft flex shrink-0 items-center gap-3 rounded-lg px-3 py-1.5 ring-1">
      <span className="eyebrow text-[0.6rem] leading-none whitespace-nowrap">{title}</span>
      <div className="flex items-center gap-3 leading-none">{children}</div>
    </div>
  );
}

/**
 * One figure in a group, as "label value" on one line. Open and Closed get a
 * colour dot that matches the charts. The total is shown in bold.
 */
function Metric({ label, value, dot, total = false }) {
  return (
    <span className="flex items-center gap-1.5 leading-none whitespace-nowrap">
      {dot ? <span className="size-1.5 shrink-0 rounded-full" style={{ background: dot }} aria-hidden="true" /> : null}
      <span className="text-muted-foreground text-[0.7rem]">{label}</span>
      <span className={cn('font-mono tabular-nums', total ? 'text-sm font-bold' : 'text-xs font-semibold')}>{value}</span>
    </span>
  );
}

export function RegistryToolbar({ projectId, issues, projectPackages, filters, onFiltersChange }) {
  const stats = useMemo(() => {
    let open = 0;
    let closed = 0;
    let totalRecommendations = 0;
    let recommendationsOpen = 0;
    let recommendationsClosed = 0;
    let totalRequirements = 0;
    let requirementsOpen = 0;
    let requirementsClosed = 0;
    let evidence = 0;

    for (const issue of issues) {
      if (issue.status === 'open') open += 1;
      else if (issue.status === 'closed') closed += 1;

      for (const rec of issue.recommendations ?? []) {
        totalRecommendations += 1;
        const reqs = rec.requirements ?? [];
        const openRequirements = reqs.filter((req) => req.status !== 'closed').length;
        // Open when any requirement is open; closed only once every
        // requirement is closed. Recommendations without requirements
        // count towards neither.
        if (openRequirements > 0) recommendationsOpen += 1;
        else if (reqs.length > 0) recommendationsClosed += 1;

        for (const req of reqs) {
          totalRequirements += 1;
          if (req.status === 'closed') requirementsClosed += 1;
          else requirementsOpen += 1;
          evidence += (req.evidence ?? []).length;
        }
      }
    }

    return {
      total: issues.length,
      open,
      closed,
      totalRecommendations,
      recommendationsOpen,
      recommendationsClosed,
      totalRequirements,
      requirementsOpen,
      requirementsClosed,
      evidence,
    };
  }, [issues]);

  const hasActiveFilters = filters.status !== 'all' || filters.type !== 'all' || filters.packageId !== 'all';

  function update(patch) {
    onFiltersChange({ ...filters, ...patch });
  }

  return (
    <div className="surface-glass border-border/70 z-10 shrink-0 border-b px-5 py-2.5">
      <div className="flex items-center gap-3">
        <BackButton fallbackHref={`/projects/${projectId}`} />

        {/* Stats: issues | recommendations | requirements | evidence.
            Stays on the same line as the controls; scrolls sideways when narrow. */}
        <div className="-my-1 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1">
          <StatGroup title="Issues">
            <Metric label="Total" value={stats.total} total />
            <Metric label="Open" value={stats.open} dot="var(--chart-open)" />
            <Metric label="Closed" value={stats.closed} dot="var(--chart-closed)" />
          </StatGroup>

          <StatGroup title="Recommendations">
            <Metric label="Total" value={stats.totalRecommendations} total />
            <Metric label="Open" value={stats.recommendationsOpen} dot="var(--chart-open)" />
            <Metric label="Closed" value={stats.recommendationsClosed} dot="var(--chart-closed)" />
          </StatGroup>

          <StatGroup title="Requirements">
            <Metric label="Total" value={stats.totalRequirements} total />
            <Metric label="Open" value={stats.requirementsOpen} dot="var(--chart-open)" />
            <Metric label="Closed" value={stats.requirementsClosed} dot="var(--chart-closed)" />
          </StatGroup>

          <StatGroup title="Evidence">
            <Metric label="Files" value={stats.evidence} total />
          </StatGroup>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={`/api/projects/${projectId}/export`}

            download

            className={buttonVariants({ variant: 'outline', size: 'sm' })}

            title="Download the registry as CSV"
          >
            <Download data-icon="inline-start" />
            Export CSV
          </a>
          <Select
            size="sm"
            value={filters.status}
            onChange={(e) => update({ status: e.target.value })}
            aria-label="Filter by status"
            title="Filter by status"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                Status: {option.label}
              </option>
            ))}
          </Select>

          <Select
            size="sm"
            value={filters.type}
            onChange={(e) => update({ type: e.target.value })}
            aria-label="Filter by type"
            title="Filter by type"
          >
            {TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                Type: {option.label}
              </option>
            ))}
          </Select>

          <Select
            size="sm"
            value={filters.packageId}
            onChange={(e) => update({ packageId: e.target.value })}
            aria-label="Filter by package"
            title="Filter by package"
          >
            <option value="all">Package: All</option>
            {projectPackages.map((pkg) => (
              <option key={pkg._id} value={pkg._id}>
                Package: {pkg.packageId}
              </option>
            ))}
          </Select>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onFiltersChange({ status: 'all', type: 'all', packageId: 'all' })}
              title="Clear all filters"
            >
              <X data-icon="inline-start" />
              Clear
            </Button>
          )}
          <SavedViewsControl projectId={projectId} filters={filters} onApply={onFiltersChange} />
        </div>
      </div>
    </div>
  );
}
