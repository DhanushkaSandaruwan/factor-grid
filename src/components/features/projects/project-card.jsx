import Link from 'next/link';
import { ClipboardList, Eye, Pencil } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** One labelled figure inside a metric panel. */
function Metric({ label, value, emphasis = false }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground truncate text-[0.6rem] font-medium tracking-wide uppercase">{label}</dt>
      <dd
        className={cn(
          'mt-0.5 font-mono text-xs tabular-nums',
          emphasis ? 'text-foreground font-semibold' : 'text-foreground/85 font-medium',
        )}
      >
        {value}
      </dd>
    </div>
  );
}

/**
 * Summary card for one project on the dashboard. Shows the client, the
 * project's configuration, its issue activity with a closed-progress bar, and
 * the actions.
 * @param {{ project: object, issueStats: object|null }} props
 */
export function ProjectCard({ project, issueStats }) {
  const id = String(project._id);
  const total = issueStats?.total ?? 0;
  const closed = issueStats?.closed ?? 0;
  const closedPercent = total > 0 ? Math.round((closed / total) * 100) : 0;

  const configuration = [
    { label: 'HF', value: project.hfAttributes.length },
    { label: 'Risk', value: project.riskAttributes.length },
    { label: 'Action', value: project.actionAttributes.length },
    { label: 'Packages', value: project.packages.length },
  ];
  const activity = [
    { label: 'Issues', value: total, emphasis: true },
    { label: 'Open', value: issueStats?.open ?? 0 },
    { label: 'Closed', value: closed },
    { label: 'Recs', value: issueStats?.recommendations ?? 0 },
  ];

  return (
    <Card
      size="sm"
      className="group relative flex h-full flex-col gap-3 transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-enterprise-lg"
    >
      {/* Accent edge: the card's identity colour, kept thin so the grid stays calm. */}
      <span
        aria-hidden="true"
        className="from-primary to-chart-2 absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-70 transition-opacity group-hover:opacity-100"
      />
      <CardHeader className="gap-0.5 pt-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-muted-foreground truncate text-[0.65rem] font-medium tracking-wide uppercase">
              {project.client}
            </p>
            <CardTitle className="line-clamp-1 text-[0.95rem] font-semibold tracking-tight">{project.title}</CardTitle>
          </div>
          <Badge tone="accent" mono className="h-5 shrink-0">
            {project.issueIdPrefix}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3 py-0">
        <p className="text-muted-foreground line-clamp-2 min-h-[2.1em] text-xs leading-relaxed">
          {project.description || 'No description provided.'}
        </p>

        <div className="mt-auto space-y-3">
          {/* One panel: configuration on top, activity below, split by a hairline. */}
          <dl className="border-border/70 bg-muted/40 space-y-2.5 rounded-xl border px-3 py-2.5">
            <div className="grid grid-cols-4 gap-2">
              {configuration.map((item) => (
                <Metric key={item.label} label={item.label} value={item.value} />
              ))}
            </div>
            <div className="border-border/70 grid grid-cols-4 gap-2 border-t pt-2.5">
              {activity.map((item) => (
                <Metric key={item.label} label={item.label} value={item.value} emphasis={item.emphasis} />
              ))}
            </div>
          </dl>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[0.65rem]">
              <span className="text-muted-foreground">Issues closed</span>
              <span className="font-mono font-medium tabular-nums">{closedPercent}%</span>
            </div>
            <div
              className="bg-muted h-1.5 w-full overflow-hidden rounded-full"
              role="progressbar"
              aria-label={`Issues closed: ${closedPercent}%`}
              aria-valuenow={closedPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="from-primary to-chart-2 h-full rounded-full bg-gradient-to-r transition-[width] duration-500"
                style={{ width: `${closedPercent}%` }}
              />
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="border-border/70 justify-between gap-2 border-t pt-3">
        <span className="text-muted-foreground text-[0.65rem]">Created {formatDate(project.createdAt)}</span>
        <div className="flex items-center gap-1">
          <Link href={`/projects/${id}`} className={buttonVariants({ variant: 'outline', size: 'xs' })}>
            <Eye data-icon="inline-start" />
            View
          </Link>
          <Link href={`/projects/${id}/registry`} className={buttonVariants({ size: 'xs' })}>
            <ClipboardList data-icon="inline-start" />
            Registry
          </Link>
          <Link
            href={`/projects/${id}/edit`}
            aria-label={`Edit ${project.title}`}
            className={buttonVariants({ variant: 'ghost', size: 'icon-xs' })}
          >
            <Pencil />
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
