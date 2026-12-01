import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { getProjectsForUser } from '@/lib/services/project-service';
import { getComparisonExtras, getIssueStatsByProject } from '@/lib/services/project-comparison-service';
import { buildComparisonRows, MAX_COMPARED_PROJECTS, pickComparedIds } from '@/lib/comparison';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/features/feedback/empty-state';
import { BackButton } from '@/components/features/projects/back-button';
import { Scale } from 'lucide-react';

export const metadata = {
  title: 'Compare projects',
};

/** Rows of the comparison table: label and the field it shows. */
const ROWS = [
  { key: 'client', label: 'Client' },
  { key: 'prefix', label: 'Issue ID prefix' },
  { key: 'hf', label: 'HF attributes' },
  { key: 'risk', label: 'Risk attributes' },
  { key: 'action', label: 'Action attributes' },
  { key: 'packages', label: 'Packages' },
  { key: 'team', label: 'People (including owner)' },
  { key: 'issues', label: 'Issues', strong: true },
  { key: 'open', label: 'Open issues' },
  { key: 'closed', label: 'Closed issues' },
  { key: 'closedPercent', label: 'Closed', suffix: '%' },
  { key: 'recommendations', label: 'Recommendations' },
  { key: 'requirements', label: 'Requirements' },
  { key: 'files', label: 'Evidence and import files' },
];

/** Pick projects and compare their numbers side by side. */
export default async function ComparePage({ searchParams }) {
  const { userId } = await auth();
  const params = await searchParams;
  const projects = await getProjectsForUser(userId);
  const allowedIds = projects.map((p) => String(p._id));
  const chosen = pickComparedIds(params?.ids, allowedIds);

  const [stats, extras] = await Promise.all([
    getIssueStatsByProject(chosen),
    getComparisonExtras(chosen),
  ]);
  const picked = chosen.map((id) => projects.find((p) => String(p._id) === id)).filter(Boolean);
  const rows = buildComparisonRows(picked, stats, extras.members, extras.files);

  return (
    <div className="scrollbar-refined h-full overflow-y-auto">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 p-4 sm:p-6">
        <header className="flex items-center gap-3">
          <BackButton fallbackHref="/dashboard" />
          <div className="min-w-0">
            <p className="eyebrow">Portfolio</p>
            <h1 className="text-2xl font-semibold tracking-tight">Compare projects</h1>
          </div>
        </header>

        {projects.length < 2 ? (
          <EmptyState
            icon={Scale}
            title="Nothing to compare yet"
            description="Comparison needs at least two projects you can see. Create another project, or ask to be invited to one."
            action={<Link href="/projects/new" className={buttonVariants({ size: 'sm' })}>New Project</Link>}
          />
        ) : (
          <>
            <Card className="[--card-spacing:--spacing(4)]">
              <CardHeader>
                <CardTitle className="text-sm">Choose up to {MAX_COMPARED_PROJECTS} projects</CardTitle>
                <CardDescription className="text-xs">Tick the projects, then click Compare.</CardDescription>
              </CardHeader>
              <CardContent>
                <form method="get" action="/compare" className="flex flex-col gap-3">
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((project) => {
                      const id = String(project._id);
                      return (
                        <label key={id} className="border-border/70 hover:bg-muted/50 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                          <input
                            type="checkbox"
                            name="ids"
                            value={id}
                            defaultChecked={chosen.includes(id)}
                            className="accent-primary size-3.5"
                          />
                          <span className="min-w-0 truncate">{project.title}</span>
                        </label>
                      );
                    })}
                  </div>
                  <div>
                    <button type="submit" className={buttonVariants({ size: 'sm' })}>
                      Compare
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {rows.length === 0 ? (
              <p className="text-muted-foreground text-sm">Choose at least one project above to see its numbers.</p>
            ) : (
              <div className="border-border/70 bg-card overflow-x-auto rounded-xl border shadow-soft">
                <table className="w-full min-w-[40rem] text-sm">
                  <thead>
                    <tr className="border-border/70 border-b">
                      <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium">Measure</th>
                      {rows.map((row) => (
                        <th key={row.id} className="px-4 py-3 text-left align-top">
                          <Link href={`/projects/${row.id}`} className="hover:text-primary font-semibold">
                            {row.title}
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ROWS.map((measure) => (
                      <tr key={measure.key} className="border-border/60 border-b last:border-0">
                        <th scope="row" className="text-muted-foreground px-4 py-2.5 text-left text-xs font-medium">
                          {measure.label}
                        </th>
                        {rows.map((row) => (
                          <td
                            key={row.id}
                            className={`px-4 py-2.5 font-mono tabular-nums ${measure.strong ? 'font-semibold' : ''}`}
                          >
                            {row[measure.key]}
                            {measure.suffix ?? ''}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
