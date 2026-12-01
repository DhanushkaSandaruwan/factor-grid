'use client';

import { useEffect, useState } from 'react';
import { Bookmark, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
    <div className="flex flex-wrap items-center gap-1.5">
      <Bookmark className="text-muted-foreground size-3.5" aria-hidden="true" />
      <Select
        size="sm"
        aria-label="Saved views"
        value={selected}
        onChange={(e) => choose(e.target.value)}
        className="w-auto"
      >
        <option value="">{views.length ? 'Saved views' : 'No saved views'}</option>
        {views.map((view) => (
          <option key={view._id} value={view._id}>
            {view.name}
          </option>
        ))}
      </Select>
      {selected ? (
        <Button variant="ghost" size="icon-xs" onClick={remove} aria-label="Delete this saved view" title="Delete this saved view">
          <Trash2 />
        </Button>
      ) : null}
      {naming ? (
        <>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="View name"
            aria-label="View name"
            className="h-7 w-36 text-xs"
            maxLength={60}
          />
          <Button size="xs" onClick={save} disabled={!name.trim()}>
            Save
          </Button>
          <Button size="xs" variant="ghost" onClick={() => setNaming(false)}>
            Cancel
          </Button>
        </>
      ) : (
        <Button size="xs" variant="outline" onClick={() => setNaming(true)}>
          Save view
        </Button>
      )}
      {error ? <span role="alert" className="text-destructive text-xs">{error}</span> : null}
    </div>
  );
}
