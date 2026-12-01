import { cn } from '@/lib/utils';

/**
 * Friendly placeholder for a section with nothing in it yet. Says what the
 * section is for and what to do next, with an optional action.
 * @param {{ icon?: React.ComponentType<{className?: string}>, title: string, description: string, action?: React.ReactNode, className?: string }} props
 */
export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 px-6 py-10 text-center', className)}>
      {Icon ? (
        <span className="bg-accent text-primary mb-1 flex size-10 items-center justify-center rounded-xl">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      ) : null}
      <p className="text-foreground text-sm font-semibold">{title}</p>
      <p className="text-muted-foreground max-w-sm text-xs leading-relaxed">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
