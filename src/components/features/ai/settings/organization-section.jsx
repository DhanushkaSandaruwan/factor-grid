'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, ImagePlus, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { MAX_ORGANIZATION_NAME } from '@/lib/organization';

/**
 * Organization name and logo, shown to everyone in the top bar. Only the
 * deployment administrator can change them; everyone else sees them read-only.
 */
export function OrganizationSection() {
  const router = useRouter();
  const fileInput = useRef(null);
  const [info, setInfo] = useState(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  async function load() {
    const res = await fetch('/api/organization');
    const data = await res.json();
    setInfo(data);
    setName(data.name ?? '');
  }

  useEffect(() => {
    load().catch(() => setError('Could not load the organization settings.'));
  }, []);

  async function run(action) {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const result = await action();
      if (!result.ok) throw new Error(result.error ?? 'Could not save.');
      await load();
      // Re-render the server parts of the page, so the top bar shows the new name and logo.
      router.refresh();
      setMessage('Saved. The top bar is updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }

  async function saveName(event) {
    event.preventDefault();
    await run(async () => {
      const res = await fetch('/api/organization', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, error: data.error };
    });
  }

  async function uploadLogo(file) {
    if (!file) return;
    await run(async () => {
      const res = await fetch('/api/organization/logo', {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, error: data.error };
    });
    if (fileInput.current) fileInput.current.value = '';
  }

  async function removeLogo() {
    await run(async () => {
      const res = await fetch('/api/organization/logo', { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, error: data.error };
    });
  }

  if (!info) {
    return error ? <p className="text-destructive text-sm">{error}</p> : <Spinner className="text-muted-foreground size-4" />;
  }

  const canEdit = info.canEdit;

  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="text-primary size-4" aria-hidden="true" />
          Organization
        </CardTitle>
        <CardDescription>
          The name and logo shown at the top of every page for everyone who uses this installation.
          {canEdit ? '' : ' Only the administrator can change them.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={saveName} className="space-y-2">
          <Label htmlFor="org-name">Organization name</Label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id="org-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={MAX_ORGANIZATION_NAME}
              disabled={!canEdit || busy}
              placeholder="e.g. Altair Human Factors"
              className="max-w-sm"
            />
            {canEdit ? (
              <Button type="submit" size="sm" disabled={busy || !name.trim() || name.trim() === info.name}>
                Save name
              </Button>
            ) : null}
          </div>
        </form>

        <div className="space-y-2">
          <p className="text-sm font-medium">Logo</p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="border-border/70 bg-muted/40 flex size-16 items-center justify-center rounded-xl border">
              {info.hasLogo ? (
                // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo served by our API
                <img src={`/api/organization/logo?v=${info.logoVersion}`} alt="Current logo" className="size-12 object-contain" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- bundled default logo
                <img src="/logo-mark.svg" alt="Default logo" className="size-12 rounded-lg" />
              )}
            </div>
            {canEdit ? (
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  id="org-logo-file"
                  onChange={(e) => uploadLogo(e.target.files?.[0])}
                  disabled={busy}
                />
                <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileInput.current?.click()}>
                  <ImagePlus data-icon="inline-start" />
                  {info.hasLogo ? 'Replace logo' : 'Upload logo'}
                </Button>
                {info.hasLogo ? (
                  <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={removeLogo}>
                    <Trash2 data-icon="inline-start" />
                    Use default
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
          <p className="text-muted-foreground text-xs">PNG, JPEG or WebP, up to 2 MB. A square image works best.</p>
        </div>

        {busy ? <Spinner className="text-muted-foreground size-4" /> : null}
        {message ? <p role="status" className="text-primary text-sm">{message}</p> : null}
        {error ? <p role="alert" className="text-destructive text-sm">{error}</p> : null}
      </CardContent>
    </Card>
  );
}
