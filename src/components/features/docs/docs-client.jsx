'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, Info, Lightbulb, TriangleAlert, Sparkles } from 'lucide-react';
import { cn } from 'cn';
import { Input } from '@/components/ui/input';
import { DOC_CATEGORIES, DOC_TOPICS } from '@/lib/docs/index';
import { searchTopics } from '@/lib/docs/search';

/** Render one body block of a topic. */
function Block({ block }) {
  switch (block.type) {
    case 'p':
      return <p className="text-foreground/90 text-[0.95rem] leading-relaxed">{block.text}</p>;
    case 'list':
      return (
        <ul className="text-foreground/90 list-disc space-y-1.5 pl-5 text-[0.95rem] leading-relaxed">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'steps':
      return (
        <ol className="text-foreground/90 list-decimal space-y-1.5 pl-5 text-[0.95rem] leading-relaxed">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      );
    case 'example':
      return (
        <div className="bg-muted/60 border-border/70 rounded-lg border p-3.5">
          <p className="text-muted-foreground mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {block.title ?? 'Example'}
          </p>
          <p className="text-foreground/90 text-sm leading-relaxed">{block.text}</p>
        </div>
      );
    case 'tip':
      return <Callout tone="tip" icon={Lightbulb} label="Tip" text={block.text} />;
    case 'warning':
      return <Callout tone="warning" icon={TriangleAlert} label="Important" text={block.text} />;
    default:
      return null;
  }
}

function Callout({ tone, icon: Icon, label, text }) {
  return (
    <div
      className={cn(
        'flex gap-2.5 rounded-lg border p-3.5 text-sm leading-relaxed',
        tone === 'warning'
          ? 'border-amber-300/70 bg-amber-50 text-amber-900'
          : 'border-primary/25 bg-primary/5 text-foreground/90',
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>
        <span className="font-semibold">{label}: </span>
        {text}
      </p>
    </div>
  );
}

/**
 * Documentation page. Categories and search on the left, the chosen topic on
 * the right. Search matches every word typed, across titles, keywords and text.
 */
export function DocsClient() {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(DOC_TOPICS[0]?.id ?? null);

  // Open a topic from the link, for example /docs#ai-settings.
  useEffect(() => {
    const fromHash = window.location.hash.replace('#', '');
    if (fromHash && DOC_TOPICS.some((t) => t.id === fromHash)) setSelectedId(fromHash);
  }, []);

  useEffect(() => {
    if (selectedId) window.history.replaceState(null, '', `#${selectedId}`);
  }, [selectedId]);

  const results = useMemo(() => searchTopics(DOC_TOPICS, query), [query]);
  const searching = query.trim().length > 0;
  const selected = DOC_TOPICS.find((t) => t.id === selectedId) ?? results[0] ?? null;
  const categoryTitle = (id) => DOC_CATEGORIES.find((c) => c.id === id)?.title ?? '';

  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <aside className="border-border/70 bg-card flex max-h-[45%] shrink-0 flex-col border-b md:max-h-none md:w-72 md:border-r md:border-b-0">
        <div className="border-border/70 border-b p-3">
          <h1 className="mb-2 px-1 text-lg font-semibold tracking-tight">Documentation</h1>
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the documentation…"
              aria-label="Search the documentation"
              className="pl-8"
            />
          </div>
          {searching ? (
            <p className="text-muted-foreground mt-2 px-1 text-xs">
              {results.length === 0 ? 'No topics match. Try a shorter word.' : `${results.length} topic(s) found`}
            </p>
          ) : null}
        </div>

        <nav aria-label="Documentation topics" className="scrollbar-refined flex-1 overflow-y-auto p-2">
          {searching
            ? results.map((topic) => (
                <TopicButton
                  key={topic.id}
                  topic={topic}
                  selected={selected?.id === topic.id}
                  onSelect={setSelectedId}
                  note={categoryTitle(topic.category)}
                />
              ))
            : DOC_CATEGORIES.map((category) => {
                const topics = DOC_TOPICS.filter((t) => t.category === category.id);
                return (
                  <div key={category.id} className="mb-3">
                    <p className="text-muted-foreground px-2.5 pt-2 pb-1 text-[0.7rem] font-semibold tracking-wide uppercase">
                      {category.title}
                    </p>
                    {topics.map((topic) => (
                      <TopicButton
                        key={topic.id}
                        topic={topic}
                        selected={selected?.id === topic.id}
                        onSelect={setSelectedId}
                      />
                    ))}
                  </div>
                );
              })}
        </nav>
      </aside>

      <main className="scrollbar-refined min-h-0 min-w-0 flex-1 overflow-y-auto">
        {selected ? (
          <article className="mx-auto w-full max-w-3xl space-y-5 p-5 sm:p-8" aria-labelledby="doc-title">
            <header className="space-y-2">
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                {categoryTitle(selected.category)}
              </p>
              <h2 id="doc-title" className="text-2xl font-semibold tracking-tight">
                {selected.title}
              </h2>
              <p className="text-muted-foreground text-[0.95rem] leading-relaxed">{selected.summary}</p>
            </header>
            <div className="space-y-4">
              {selected.body.map((block, index) => (
                <Block key={index} block={block} />
              ))}
            </div>
            <footer className="border-border/70 text-muted-foreground flex items-start gap-2 border-t pt-4 text-xs">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <p>Something missing or unclear? Ask your administrator, so this page can be improved.</p>
            </footer>
          </article>
        ) : (
          <p className="text-muted-foreground p-8 text-sm">Choose a topic on the left.</p>
        )}
      </main>
    </div>
  );
}

function TopicButton({ topic, selected, onSelect, note }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(topic.id)}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'focus-ring block w-full rounded-md px-2.5 py-1.5 text-left text-sm transition-colors',
        selected ? 'bg-accent text-foreground font-medium' : 'text-foreground/80 hover:bg-muted hover:text-foreground',
      )}
    >
      <span className="block">{topic.title}</span>
      {note ? <span className="text-muted-foreground block text-[0.7rem]">{note}</span> : null}
    </button>
  );
}
