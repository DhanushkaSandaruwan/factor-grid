'use client';

import { useEffect, useState } from 'react';
import { Bookmark, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select } from '@/components/ui/select';

/**
 * Saved filter views for the registry. Choosing a view applies its filters;
 * "Save view" stores the current filters under a name. Views are personal.
 * @param {{ projectId: string, filters: object, onApply: (filters: object) => void }} props
 */
export function SavedViewsControl({ projectId, filters, onApply }) {
  const [views, setViews] = useState([]);
  const [selected, setSelected] = useState('');
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState(null);
  const base = `/api/projects/${projectId}/saved-views`;

  useEffect(() => {
    let active = true;
    fetch(base)
      .then((res) => res.json())
      .then((data) => active && setViews(data.views ?? []))
      .catch(() => active && setViews([]));
    return () => {
      active = false;
    };
  }, [base]);

  function choose(id) {
    setSelected(id);
    const view = views.find((v) => v._id === id);
    if (view) onApply(view.filters);
  }

  async function save() {
    setError(null);
    const res = await fetch(base, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, filters }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? 'Could not save the view.');
      return;
    }
    setViews((prev) => [...prev, data.view].sort((a, b) => a.name.localeCompare(b.name)));
    setSelected(data.view._id);
    setName('');
    setNaming(false);
  }

  async function remove() {
    if (!selected) return;
    const res = await fetch(`${base}/${selected}`, { method: 'DELETE' });
    if (res.ok) {
      setViews((prev) => prev.filter((v) => v._id !== selected));
      setSelected('');
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={selected ? 'secondary' : 'outline'}
          size="icon-sm"
          aria-label="Saved views"
          title={selected ? 'Saved views (a view is applied)' : 'Saved views'}
        >
          <Bookmark />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-3 p-3 text-sm">
        <div className="space-y-1.5">
          <p className="text-xs font-medium">Saved views</p>
          <div className="flex items-center gap-1.5">
            <Select
              size="sm"
              aria-label="Choose a saved view"
              value={selected}
              onChange={(e) => choose(e.target.value)}
              className="min-w-0 flex-1"
            >
              <option value="">{views.length ? 'Choose a view' : 'No saved views yet'}</option>
              {views.map((view) => (
                <option key={view._id} value={view._id}>
                  {view.name}
                </option>
              ))}
            </Select>
            {selected ? (
              <Button variant="ghost" size="icon-sm" onClick={remove} aria-label="Delete this saved view" title="Delete this saved view">
                <Trash2 />
              </Button>
            ) : null}
          </div>
        </div>

        <div className="border-border/70 space-y-1.5 border-t pt-3">
          <p className="text-muted-foreground text-xs">Save the current filters under a name.</p>
          {naming ? (
            <div className="flex items-center gap-1.5">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="View name"
                aria-label="View name"
                className="h-7 min-w-0 flex-1 text-xs"
                maxLength={60}
              />
              <Button size="xs" onClick={save} disabled={!name.trim()}>
                Save
              </Button>
              <Button size="xs" variant="ghost" onClick={() => setNaming(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button size="xs" variant="outline" onClick={() => setNaming(true)}>
              Save current filters
            </Button>
          )}
          {error ? <p role="alert" className="text-destructive text-xs">{error}</p> : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
