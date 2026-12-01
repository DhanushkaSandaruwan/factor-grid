'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { isTypingTarget, SHORTCUT_LIST, shortcutAction } from '@/lib/shortcuts';

/** How long "g" waits for its second key. */
const SEQUENCE_MS = 1200;

/** Keys that work anywhere in the signed-in app. Ignored while typing or with Ctrl, Cmd or Alt. */
export function KeyboardShortcuts() {
  const router = useRouter();
  const [helpOpen, setHelpOpen] = useState(false);
  const pendingG = useRef(false);
  const timer = useRef(null);

  useEffect(() => {
    function clearPending() {
      pendingG.current = false;
      clearTimeout(timer.current);
    }

    function onKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      const action = shortcutAction(event.key, pendingG.current);
      clearPending();
      if (!action) return;

      if (action.type === 'pending') {
        pendingG.current = true;
        timer.current = setTimeout(clearPending, SEQUENCE_MS);
        return;
      }
      event.preventDefault();
      if (action.type === 'nav') router.push(action.href);
      if (action.type === 'search') {
        document.querySelector('input[aria-label="Search"]')?.focus();
      }
      if (action.type === 'help') setHelpOpen(true);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearPending();
    };
  }, [router]);

  return (
    <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
      <DialogContent title="Keyboard shortcuts" description="These work anywhere in the app, except while you are typing.">
        <ul className="space-y-2 text-sm">
          {SHORTCUT_LIST.map((item) => (
            <li key={item.keys} className="flex items-center justify-between gap-4">
              <span>{item.description}</span>
              <kbd className="bg-muted border-border/70 rounded-md border px-2 py-0.5 font-mono text-xs">{item.keys}</kbd>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
