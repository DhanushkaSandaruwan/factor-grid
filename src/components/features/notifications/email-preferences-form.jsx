'use client';

import { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Spinner } from '@/components/ui/spinner';
import { EMAIL_PREFERENCES } from '@/lib/email-preferences';

/**
 * Email settings for the signed-in person. Each switch saves straight away.
 * If saving fails, the switch goes back to where it was.
 */
export function EmailPreferencesForm() {
  const [preferences, setPreferences] = useState(null);
  const [savingKey, setSavingKey] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/me/email-preferences')
      .then((res) => res.json())
      .then((data) => active && setPreferences(data.preferences ?? {}))
      .catch(() => active && setError('Could not load your email settings.'));
    return () => {
      active = false;
    };
  }, []);

  async function toggle(key, value) {
    const previous = preferences;
    setPreferences((prev) => ({ ...prev, [key]: value }));
    setSavingKey(key);
    setError(null);
    try {
      const res = await fetch('/api/me/email-preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Could not save.');
      setPreferences(data.preferences);
    } catch (err) {
      setPreferences(previous);
      setError(err instanceof Error ? err.message : 'Could not save.');
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="text-primary size-4" aria-hidden="true" />
          Email settings
        </CardTitle>
        <CardDescription>
          Choose which emails HFDIR sends you. You can change these at any time.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {preferences === null && !error ? <Spinner className="text-muted-foreground size-4" /> : null}
        {preferences
          ? EMAIL_PREFERENCES.map((item) => (
              <div key={item.key} className="border-border/70 flex items-start justify-between gap-4 border-b pb-4 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <label htmlFor={`pref-${item.key}`} className="text-sm font-medium">
                    {item.label}
                  </label>
                  <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">{item.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {savingKey === item.key ? <Spinner className="size-3" /> : null}
                  <Switch
                    id={`pref-${item.key}`}
                    checked={preferences[item.key] !== false}
                    disabled={savingKey === item.key}
                    onCheckedChange={(value) => toggle(item.key, value)}
                  />
                </div>
              </div>
            ))
          : null}
        <p className="text-muted-foreground border-border/70 border-t pt-4 text-xs leading-relaxed">
          Invitations to projects and notices that a project was deleted are always sent, because they tell you about
          your access.
        </p>
        {error ? <p role="alert" className="text-destructive text-sm">{error}</p> : null}
      </CardContent>
    </Card>
  );
}
