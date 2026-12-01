'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { FolderPlus, Scale, Search, SearchX } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { EmptyState } from '@/components/features/feedback/empty-state';
import { PROJECT_SORTS, filterAndSortProjects } from '@/lib/project-list';
import { EmptyProjects } from './empty-projects';
import { ProjectCard } from './project-card';

/**
 * Dashboard projects column: search box, sort choice and the project cards.
 * Searching matches every word typed, across title, client, prefix and description.
 * @param {{ projects: object[], issueStats: Record<string, object> }} props
 */
export function ProjectsOverview({ projects, issueStats }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');

  const visible = useMemo(
    () => filterAndSortProjects(projects, { query, sort }, issueStats),
    [projects, query, sort, issueStats],
  );

  if (projects.length === 0) {
    return <EmptyProjects />;
  }

  return (
    <div className="flex flex-col gap-5 p-1 sm:p-2">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="eyebrow">Portfolio</p>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="text-muted-foreground text-sm">
            {visible.length === projects.length
              ? projects.length === 1
                ? '1 project'
                : `${projects.length} projects`
              : `${visible.length} of ${projects.length} projects`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {projects.length >= 2 ? (
            <Link href="/compare" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <Scale data-icon="inline-start" />
              Compare
            </Link>
          ) : null}
          <Link href="/projects/new" className={buttonVariants({ size: 'sm', className: 'shadow-soft' })}>
            <FolderPlus data-icon="inline-start" />
            New Project
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, client or prefix…"
            aria-label="Search projects"
            className="pl-8"
          />
        </div>
        <Select size="sm" aria-label="Sort projects" value={sort} onChange={(e) => setSort(e.target.value)}>
          {PROJECT_SORTS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No projects match your search"
          description="Try a shorter word, or clear the search box to see every project."
          action={
            <button
              type="button"
              onClick={() => setQuery('')}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Clear search
            </button>
          }
        />
      ) : (
        <div className="grid items-stretch gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {visible.map((project) => (
            <ProjectCard
              key={String(project._id)}
              project={project}
              issueStats={issueStats[String(project._id)] ?? null}
            />
          ))}
        </div>
      )}
    </div>
  );
}
