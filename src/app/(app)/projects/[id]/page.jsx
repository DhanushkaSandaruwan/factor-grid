import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Pencil, ClipboardList } from 'lucide-react';
import { auth } from '@clerk/nextjs/server';
import { getProjectById } from '@/lib/services/project-service';
import { getProjectAnalytics } from '@/lib/services/project-analytics-service';
import { getProjectTeam, hasActiveMembership } from '@/lib/services/membership-service';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BackButton } from '@/components/features/projects/back-button';
import { ProjectMetrics } from '@/components/features/projects/project-metrics';
import { ProjectCharts } from '@/components/features/projects/project-charts';
import { ProjectTrendCard } from '@/components/features/projects/project-trend-card';
import { ProjectTeam } from '@/components/features/projects/project-team';

export async function generateMetadata({ params }) {
  const { userId } = await auth();
  const project = await getProjectById(userId, (await params).id);
  return { title: project ? project.title : 'Project' };
}

/** Project view page — analytics charts, metrics and team management. */
export default async function ProjectPage({ params }) {
  const { userId } = await auth();
  const { id } = await params;
  const project = await getProjectById(userId, id);
  if (!project) notFound();

  const isOwner = String(project.createdBy) === userId;
  const isEditor = isOwner ? true : await hasActiveMembership(userId, id, ['editor']);
  const canEdit = isOwner || isEditor;
  const [analytics, team] = await Promise.all([
    getProjectAnalytics(project),
    getProjectTeam(project, { includeInviteLinks: canEdit }),
  ]);

  return (
    // On xl+ screens the page fits the viewport: the four columns scroll
    // internally instead of the page. On smaller screens the page scrolls
    // normally and the columns stack.
    <div className="scrollbar-refined h-full overflow-y-auto xl:overflow-hidden">
      <div className="flex min-h-full w-full flex-col gap-4 p-4 sm:p-6 xl:h-full xl:min-h-0">
        <header className="flex flex-wrap items-center gap-3">
          <BackButton fallbackHref="/dashboard" />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="eyebrow">{project.client}</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate text-2xl font-semibold tracking-tight">{project.title}</h1>
              <Badge tone="accent" mono className="h-6 px-2 text-xs">
                {project.issueIdPrefix}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/projects/${String(project._id)}/report`}
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Report
            </Link>
            {canEdit ? (
              <Link
                href={`/projects/${String(project._id)}/import`}
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                Import
              </Link>
            ) : null}
            <Link
              href={`/projects/${String(project._id)}/activity`}
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Activity
            </Link>
            <Link
              href={`/projects/${String(project._id)}/traceability`}
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Traceability
            </Link>
          </div>
          {canEdit && (
            <div className="flex items-center gap-2">
              <Link
                href={`/projects/${String(project._id)}/registry`}
                className={buttonVariants({ variant: 'secondary', size: 'sm' })}
              >
                <ClipboardList data-icon="inline-start" />
                Issue Registry
              </Link>
              <Link
                href={`/projects/${String(project._id)}/edit`}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                <Pencil data-icon="inline-start" />
                Edit project
              </Link>
              {isOwner ? (
                <Link
                  href={`/projects/${String(project._id)}/delete`}
                  className={buttonVariants({ variant: 'destructive', size: 'sm' })}
                >
                  Delete
                </Link>
              ) : null}
            </div>
          )}
        </header>

        {/* Each column scrolls internally, which clips its children's shadows at the
            scrollport edge. The negative margin plus matching padding keeps the cards
            in place while giving their shadows room to render. */}
        <div className="grid flex-1 gap-4 xl:min-h-0 xl:grid-cols-4">
          <section className="scrollbar-refined flex flex-col gap-4 *:shrink-0 xl:-m-1 xl:min-h-0 xl:overflow-y-auto xl:p-1">
            <ProjectMetrics analytics={analytics} />
          </section>
          <section className="scrollbar-refined grid gap-4 xl:col-span-2 xl:-m-1 xl:min-h-0 xl:grid-rows-2 xl:overflow-y-auto xl:p-1">
            <ProjectCharts analytics={analytics} />
            <ProjectTrendCard analytics={analytics} />
          </section>
          <section className="scrollbar-refined flex flex-col gap-4 *:shrink-0 xl:-m-1 xl:min-h-0 xl:overflow-y-auto xl:p-1">
            <ProjectTeam projectId={String(project._id)} team={team} canManage={canEdit} isOwner={isOwner} />
          </section>
        </div>
      </div>
    </div>
  );
}
