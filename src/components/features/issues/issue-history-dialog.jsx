'use client';

import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';

function formatWhen(value) {
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Show one change as "Label: from → to", with empties marked. */
function ChangeLine({ change }) {
  return (
    <li className="text-foreground/90 text-xs leading-relaxed">
      <span className="font-medium">{change.label}:</span>{' '}
      <span className="text-muted-foreground line-through decoration-transparent">
        {change.from || 'empty'}
      </span>{' '}
      <span aria-hidden="true">→</span> <span>{change.to || 'empty'}</span>
    </li>
  );
}

/**
 * Change history of one issue: who changed what, and when, with the old and
 * new values. Read-only, shown to every project member.
 * @param {{ projectId: string, issueId: string, issueCode: string }} props
 */
export function IssueHistoryDialog({ projectId, issueId, issueCode }) {
  const [open, setOpen] = useState(false);
  const [events, setEvents] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setError(null);
    fetch(`/api/projects/${projectId}/issues/${issueId}/history`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.error) setError(data.error);
        else setEvents(data.events ?? []);
      })
      .catch(() => active && setError('Could not load the history.'));
    return () => {
      active = false;
    };
  }, [open, projectId, issueId]);

  return (
    <div className="px-4 pb-2.5">
      <Button variant="outline" size="sm" className="w-full" onClick={() => setOpen(true)}>
        <History data-icon="inline-start" />
        History
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title={`History · ${issueCode}`}
          description="Every change to this issue, newest first. Entries cannot be edited or removed."
        >
          <div className="scrollbar-refined max-h-[60vh] space-y-3 overflow-y-auto pr-1">
            {events === null && !error ? <Spinner className="text-muted-foreground size-4" /> : null}
            {error ? <p className="text-destructive text-sm">{error}</p> : null}
            {events?.length === 0 ? <p className="text-muted-foreground text-sm">No changes yet. Edits, status changes and assignments appear here as they happen.</p> : null}
            {(events ?? []).map((event) => (
              <div key={event._id} className="border-border/70 rounded-lg border p-3">
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-medium">{event.actorName}</span>
                  <time className="text-muted-foreground font-mono text-[0.7rem]" dateTime={event.createdAt}>
                    {formatWhen(event.createdAt)}
                  </time>
                </div>
                {event.changes?.length ? (
                  <ul className="space-y-1">
                    {event.changes.map((change, index) => (
                      <ChangeLine key={`${change.field}-${index}`} change={change} />
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-xs">{event.summary}</p>
                )}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
