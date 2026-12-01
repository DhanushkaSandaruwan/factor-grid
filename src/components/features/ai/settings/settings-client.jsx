'use client';

import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { ApiKeysSection } from './api-keys-section';
import { ModelSection } from './model-section';
import { SystemPromptSection } from './system-prompt-section';
import { ToolsSection } from './tools-section';
import { OrganizationSection } from './organization-section';

/** Sections shown in the settings sidebar, in order. */
const SECTIONS = [
  { id: 'api-keys', label: 'API keys' },
  { id: 'model', label: 'Model' },
  { id: 'system-prompt', label: 'System prompt' },
  { id: 'tools', label: 'Tools' },
  { id: 'organization', label: 'Organization' },
];

/**
 * AI Settings client component. A sidebar lists the sections and the selected
 * one fills the page, so the whole screen fits in the viewport. Only the
 * content pane scrolls, and only when a section is taller than the screen.
 */
export function SettingsClient() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeId, setActiveId] = useState(SECTIONS[0].id);

  async function fetchSettings() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/settings');
      if (!res.ok) throw new Error('Failed to load settings');
      const data = await res.json();
      setSettings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSettings();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-muted-foreground text-sm">Loading settings…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 py-20">
        <p className="text-destructive text-sm">{error}</p>
        <Button onClick={fetchSettings} variant="outline">Retry</Button>
      </div>
    );
  }

  const renderSection = () => {
    switch (activeId) {
      case 'model':
        return <ModelSection settings={settings} onSettingsChange={setSettings} />;
      case 'system-prompt':
        return <SystemPromptSection settings={settings} onSettingsChange={setSettings} />;
      case 'organization':
        return <OrganizationSection />;
      case 'tools':
        return <ToolsSection settings={settings} onSettingsChange={setSettings} />;
      default:
        return <ApiKeysSection />;
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <header className="flex items-center gap-3">
        <span className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
          <Sparkles className="size-5" />
        </span>
        <div>
          <h1 className="text-foreground text-xl font-semibold tracking-tight">Settings</h1>
          <p className="text-muted-foreground text-sm">
            Organization name and logo, and the AI assistant's keys, model, system prompt and tools.
          </p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-4 md:flex-row md:gap-6">
        <nav aria-label="Settings sections" className="scrollbar-refined flex shrink-0 gap-1 overflow-x-auto md:w-52 md:flex-col">
          {SECTIONS.map((section) => {
            const selected = section.id === activeId;
            return (
              <button
                key={section.id}
                type="button"
                aria-current={selected ? 'page' : undefined}
                onClick={() => setActiveId(section.id)}
                className={cn(
                  'focus-ring rounded-lg px-3 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors',
                  selected
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {section.label}
              </button>
            );
          })}
        </nav>

        <section className="scrollbar-refined min-h-0 min-w-0 flex-1 overflow-y-auto pr-1">
          <div className="mx-auto w-full max-w-3xl pb-6">{renderSection()}</div>
        </section>
      </div>
    </div>
  );
}
