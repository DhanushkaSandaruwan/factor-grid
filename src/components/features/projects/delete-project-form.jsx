'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import Link from 'next/link';

/** Plural helper: "1 issue", "3 issues". */
function count(n, singular, plural = `${singular}s`) {
  return `${n} ${n === 1 ? singular : plural}`;
}

/**
 * Owner-only confirmation for deleting a project. Lists exactly what will be
 * lost and only enables the delete button when the project name is typed.
 * @param {{ projectId: string, title: string, summary: object }} props
 */
export function DeleteProjectForm({ projectId, title, summary }) {
  const router = useRouter();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const matches = typed.trim() === title.trim();

  const lost = [
    `${count(summary.issues, 'issue')} and ${count(summary.requirements, 'requirement')}`,
    `${count(summary.files, 'evidence or import file')} stored in file storage`,
    `${count(summary.comments, 'comment')}, ${count(summary.baselines, 'baseline')} and ${count(summary.links, 'link')}`,
    `${count(summary.templates, 'issue template')} and the full activity and change history`,
  ];
  const access = [
    `${count(summary.members, 'active member')} lose access immediately`,
    summary.invitations
      ? `${count(summary.invitations, 'pending invitation')} will be cancelled`
      : null,
  ].filter(Boolean);

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'Could not delete the project.');
        return;
      }
      router.replace('/dashboard');
      router.refresh();
    } catch {
      setError('Could not delete the project. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="border-destructive/40 [--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardTitle className="text-destructive flex items-center gap-2">
          <AlertTriangle className="size-4" aria-hidden="true" />
          This cannot be undone
        </CardTitle>
        <CardDescription>
          Deleting <span className="text-foreground font-medium">{title}</span> permanently removes it and
          everything in it. There is no recovery, no backup and no undo.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm font-medium">What will be lost</p>
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
            {lost.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Who is affected</p>
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
            {access.map((line) => (
              <li key={line}>{line}</li>
            ))}
            <li>Everyone who had access is emailed that the project was deleted, with your name.</li>
          </ul>
        </div>

        <p className="text-muted-foreground text-xs leading-relaxed">
          Reusable analysis packages are kept, because other projects may use them.
        </p>

        <div className="border-border/70 space-y-2 border-t pt-4">
          <Label htmlFor="delete-confirm" className="text-sm">
            To confirm, type <span className="font-semibold">{title}</span> below
          </Label>
          <Input
            id="delete-confirm"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            className="h-9 max-w-md"
            aria-invalid={typed.length > 0 && !matches}
          />
        </div>

        {error ? <p role="alert" className="text-destructive text-sm">{error}</p> : null}

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Link href={`/projects/${projectId}/edit`} className={buttonVariants({ variant: 'outline' })}>
            Cancel
          </Link>
          <Button variant="destructive" disabled={!matches || busy} onClick={remove}>
            {busy ? <Spinner className="size-3.5" /> : null}
            Delete project permanently
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
