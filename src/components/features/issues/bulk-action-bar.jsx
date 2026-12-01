'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

/**
 * Action bar shown above the issue list while issues are selected. Applies one
 * change to every selected issue. Closing is not offered here: each close
 * needs its own sign-off, so it stays in the issue details.
 *
 * @param {{ count: number, people: {userId: string, name: string}[], busy: boolean, onApply: (action: string, value: string|null) => void, onClear: () => void }} props
 */
export function BulkActionBar({ count, people, busy, onApply, onClear }) {
  const [action, setAction] = useState('status');
  const [value, setValue] = useState('open');

  if (count === 0) return null;

  function chooseAction(next) {
    setAction(next);
    setValue(next === 'status' ? 'open' : next === 'assignee' ? (people[0]?.userId ?? '') : '');
  }

  const canApply = action === 'dueDate' ? true : Boolean(value) || action === 'assignee';

  return (
    <div className="border-border/70 bg-accent/40 space-y-2 border-b px-4 py-2.5" role="region" aria-label="Bulk actions">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium">
          {count} selected
        </p>
        <button
          type="button"
          onClick={onClear}
          className="text-muted-foreground hover:text-foreground focus-ring rounded p-1"
          aria-label="Clear selection"
        >
          <X className="size-3.5" />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Select size="sm" aria-label="Bulk action" value={action} onChange={(e) => chooseAction(e.target.value)}>
          <option value="status">Set status</option>
          <option value="assignee">Assign to</option>
          <option value="dueDate">Set due date</option>
        </Select>

        {action === 'status' && (
          <Select size="sm" aria-label="New status" value={value} onChange={(e) => setValue(e.target.value)}>
            <option value="open">Open</option>
            <option value="transferred">Transferred</option>
          </Select>
        )}

        {action === 'assignee' && (
          <Select size="sm" aria-label="Assignee" value={value} onChange={(e) => setValue(e.target.value)}>
            <option value="">Unassigned</option>
            {people.map((person) => (
              <option key={person.userId} value={person.userId}>
                {person.name}
              </option>
            ))}
          </Select>
        )}

        {action === 'dueDate' && (
          <Input
            type="date"
            aria-label="Due date"
            className="h-7 w-auto text-xs"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        )}

        <Button
          size="sm"
          variant="secondary"
          disabled={busy || !canApply}
          onClick={() => onApply(action, action === 'dueDate' ? value || null : value)}
        >
          {busy ? 'Applying…' : 'Apply'}
        </Button>
      </div>
    </div>
  );
}
