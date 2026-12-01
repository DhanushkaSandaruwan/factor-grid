import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { ListChecks } from 'lucide-react';
import { getMyWork } from '@/lib/services/my-work-service';
import { groupMyWork, DUE_SOON_WINDOW_DAYS } from '@/lib/my-work';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/features/feedback/empty-state';

export const metadata = {
  title: 'My work',
};

const day = (value) => (value ? new Date(value).toISOString().slice(0, 10) : 'No due date');

/** One issue row: links to its project's registry. */
function WorkRow({ item, tone }) {
  return (
    <li>
      <Link
        href={`/projects/${item.projectId}/registry`}
        className="border-border/70 hover:bg-muted/60 focus-ring flex items-start justify-between gap-3 rounded-lg border px-3 py-2.5 transition-colors"
      >
        <span className="min-w-0">
          <span className="text-muted-foreground font-mono text-[0.7rem] font-semibold">{item.issueId}</span>
          <span className="text-foreground block truncate text-sm font-medium">{item.title}</span>
          <span className="text-muted-foreground block truncate text-xs">{item.projectTitle}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className="text-muted-foreground font-mono text-[0.7rem]">{day(item.dueDate)}</span>
          {tone ? <Badge tone={tone}>{tone === 'danger' ? 'Overdue' : 'Due soon'}</Badge> : null}
        </span>
      </Link>
    </li>
  );
}

/** Issues assigned to the signed-in person, grouped by urgency. */
export default async function MyWorkPage() {
  const { userId } = await auth();
  const items = await getMyWork(userId);
  const groups = groupMyWork(items);
  const openCount = groups.overdue.length + groups.dueSoon.length + groups.later.length;

  return (
    <div className="scrollbar-refined h-full overflow-y-auto">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 sm:p-6">
        <header className="space-y-1">
          <p className="eyebrow">Your issues</p>
          <h1 className="text-2xl font-semibold tracking-tight">My work</h1>
          <p className="text-muted-foreground text-sm">
            Issues assigned to you across all your projects, most urgent first.
          </p>
        </header>

        {items.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="Nothing assigned to you"
            description="When someone assigns an issue to you, it appears here with its due date. Ask your project owner or editor to assign one."
          />
        ) : (
          <>
            <p className="text-muted-foreground text-xs">
              {openCount} open{groups.closedCount ? `, ${groups.closedCount} closed` : ''}
            </p>
            {[
              { key: 'overdue', title: 'Overdue', list: groups.overdue, tone: 'danger' },
              { key: 'dueSoon', title: `Due in the next ${DUE_SOON_WINDOW_DAYS} days`, list: groups.dueSoon, tone: 'open' },
              { key: 'later', title: 'Later or no due date', list: groups.later, tone: null },
            ]
              .filter((group) => group.list.length > 0)
              .map((group) => (
                <Card key={group.key} className="[--card-spacing:--spacing(4)]">
                  <CardHeader>
                    <CardTitle className="text-sm">{group.title}</CardTitle>
                    <CardDescription className="text-xs">{group.list.length} issue(s)</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {group.list.map((item) => (
                        <WorkRow key={item._id} item={item} tone={group.tone} />
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            {openCount === 0 ? (
              <p className="text-muted-foreground text-sm">You have no open issues. Closed issues are not listed here.</p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
