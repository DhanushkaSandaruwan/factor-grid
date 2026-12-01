import { auth } from '@clerk/nextjs/server';
import { notFound } from 'next/navigation';
import { getProjectById } from '@/lib/services/project-service';
import { getIssuesByProject } from '@/lib/services/issue-service';
import { getLinksByProject } from '@/lib/services/link-service';
import { buildTraceability, GAP_LABELS } from '@/lib/traceability';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BackButton } from '@/components/features/projects/back-button';

export async function generateMetadata({ params }) {
  const { userId } = await auth();
  const { id } = await params;
  const project = await getProjectById(userId, id);
  return { title: project ? `Traceability — ${project.title}` : 'Traceability' };
}

/**
 * Traceability page: every requirement with its linked HFDR/PSID items and
 * evidence, and flags for what is missing. Read-only for every member.
 */
export default async function TraceabilityPage({ params }) {
  const { userId } = await auth();
  const { id } = await params;
  if (!userId) notFound();

  const project = await getProjectById(userId, id);
  if (!project) notFound();

  const [issues, links] = await Promise.all([getIssuesByProject(id), getLinksByProject(id)]);
  const { rows, summary } = buildTraceability({ issues, links });

  const stats = [
    { label: 'Requirements', value: summary.requirements },
    { label: 'With links', value: summary.withLinks },
    { label: 'With evidence', value: summary.withEvidence },
    { label: 'Rows with gaps', value: summary.gaps },
  ];

  return (
    <div className="scrollbar-refined h-full overflow-y-auto">
      <div className="flex min-h-full flex-col gap-4 p-4 sm:p-6">
        <header className="flex flex-wrap items-center gap-3">
          <BackButton fallbackHref={`/projects/${id}`} />
          <div className="min-w-0 flex-1">
            <p className="eyebrow">{project.client}</p>
            <h1 className="truncate text-2xl font-semibold tracking-tight">Traceability: {project.title}</h1>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="[--card-spacing:--spacing(3)]">
              <CardContent>
                <p className="text-muted-foreground text-xs">{stat.label}</p>
                <p className="font-mono text-2xl font-semibold tabular-nums">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Requirements</CardTitle>
            <CardDescription>
              {summary.issues} issue(s), {summary.issuesWithoutRequirements} without requirements. Gap flags show
              what is missing for each requirement.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {rows.length === 0 ? (
              <p className="text-muted-foreground text-sm">No requirements yet. Add recommendations and requirements to issues in the Issue Registry, and they will appear here with their links and evidence.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[60rem] text-left text-xs">
                  <thead className="text-muted-foreground border-b">
                    <tr>
                      <th className="py-2 pr-3 font-medium">Issue</th>
                      <th className="py-2 pr-3 font-medium">Owner</th>
                      <th className="py-2 pr-3 font-medium">Recommendation</th>
                      <th className="py-2 pr-3 font-medium">Requirement</th>
                      <th className="py-2 pr-3 font-medium">Status</th>
                      <th className="py-2 pr-3 font-medium">Linked HFDR/PSID</th>
                      <th className="py-2 pr-3 font-medium">Evidence</th>
                      <th className="py-2 font-medium">Gaps</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, index) => (
                      <tr key={`${row.issueId}-${index}`} className="border-border/60 border-b align-top last:border-0">
                        <td className="py-2 pr-3">
                          <span className="font-mono font-semibold">{row.issueId}</span>
                          <p className="text-muted-foreground">{row.issueTitle}</p>
                        </td>
                        <td className="py-2 pr-3">{row.owner || '—'}</td>
                        <td className="py-2 pr-3">{row.recommendation}</td>
                        <td className="py-2 pr-3">{row.requirement}</td>
                        <td className="py-2 pr-3 capitalize">{row.requirementStatus}</td>
                        <td className="py-2 pr-3">
                          {row.links.length
                            ? row.links.map((link) => (
                                <span key={link.code} className="mr-1 inline-block font-mono">
                                  {link.doorsId || link.code}
                                </span>
                              ))
                            : '—'}
                        </td>
                        <td className="py-2 pr-3 tabular-nums">{row.evidenceCount}</td>
                        <td className="py-2">
                          <div className="flex flex-wrap gap-1">
                            {row.gaps.map((gap) => (
                              <Badge key={gap} tone="danger">
                                {GAP_LABELS[gap]}
                              </Badge>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
