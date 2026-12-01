import { auth } from '@clerk/nextjs/server';
import { notFound } from 'next/navigation';
import { getProjectById, getProjectDeletionSummary } from '@/lib/services/project-service';
import { DeleteProjectForm } from '@/components/features/projects/delete-project-form';
import { BackButton } from '@/components/features/projects/back-button';

export const metadata = {
  title: 'Delete project',
};

/**
 * Owner-only page to delete a project. Shows what will be lost and requires
 * the project name to be typed before deleting.
 */
export default async function DeleteProjectPage({ params }) {
  const { userId } = await auth();
  const { id } = await params;
  if (!userId) notFound();

  const project = await getProjectById(userId, id);
  if (!project || project.createdBy !== userId) notFound();

  const summary = await getProjectDeletionSummary(id);

  return (
    <div className="scrollbar-refined h-full overflow-y-auto">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 sm:p-6">
        <header className="flex items-center gap-3">
          <BackButton fallbackHref={`/projects/${id}/edit`} />
          <div className="min-w-0">
            <p className="eyebrow">{project.client}</p>
            <h1 className="truncate text-xl font-semibold tracking-tight">Delete {project.title}</h1>
          </div>
        </header>
        <DeleteProjectForm projectId={id} title={project.title} summary={summary} />
      </div>
    </div>
  );
}
