'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

/** "1 requirement", "2 requirements". */
const plural = (n, word) => `${n} ${n === 1 ? word : `${word}s`}`;

/**
 * Delete one issue, after the user reads what goes with it and types the
 * issue ID. Owners and editors only; the server checks this again.
 * @param {{ projectId: string, issue: object, onDeleted: (issueId: string) => void }} props
 */
export function IssueDeleteDialog({ projectId, issue, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const recommendations = issue.recommendations ?? [];
  const requirements = recommendations.reduce((sum, rec) => sum + (rec.requirements?.length ?? 0), 0);
  const evidence = recommendations.reduce(
    (sum, rec) => sum + (rec.requirements ?? []).reduce((s, req) => s + (req.evidence?.length ?? 0), 0),
    0,
  );
  const matches = typed.trim() === issue.issueId;

  function handleOpenChange(next) {
    setOpen(next);
    if (!next) {
      setTyped('');
      setError(null);
    }
  }

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/issues/${issue._id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'Could not delete the issue.');
        return;
      }
      handleOpenChange(false);
      onDeleted?.(issue._id);
    } catch {
      setError('Could not delete the issue. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border-border/70 mt-auto border-t px-4 py-2.5">
      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive w-full" onClick={() => setOpen(true)}>
        <Trash2 data-icon="inline-start" />
        Delete issue
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent title={`Delete ${issue.issueId}?`} description="This cannot be undone.">
          <div className="space-y-3 text-sm">
            <p>Deleting {issue.issueId} permanently removes:</p>
            <ul className="text-muted-foreground list-disc space-y-1 pl-5">
              <li>{plural(recommendations.length, 'recommendation')}</li>
              <li>{plural(requirements, 'requirement')}</li>
              <li>{plural(evidence, 'evidence file')}, including the stored files</li>
              <li>All comments and reminders about this issue</li>
            </ul>
            <p className="text-muted-foreground text-xs">
              Links to HFDR or PSID items stay in the project, but no longer point to this issue. The activity log
              keeps a record that the issue was deleted.
            </p>
            <div className="space-y-1.5">
              <label htmlFor="delete-issue-confirm" className="mb-2 block text-xs font-medium">
                To confirm, type <span className="font-mono">{issue.issueId}</span>
              </label>
              <Input
                id="delete-issue-confirm"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete="off"
                className="h-8 font-mono"
              />
            </div>
            {error ? <p role="alert" className="text-destructive text-xs">{error}</p> : null}
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" size="sm" onClick={() => handleOpenChange(false)} disabled={busy}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" disabled={!matches || busy} onClick={remove}>
                {busy ? <Spinner className="size-3" /> : null}
                Delete issue
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
