import type { ReactNode } from 'react';
import { cn } from '@/ui/lib/cn';

/**
 * A titled surface for dashboard widgets and settings sections: header (title, subtitle, actions)
 * over a body. Astryx Card has no header slot, so this is the one place that layout lives.
 */
export function Panel({ title, subtitle, actions, children, className, bodyClassName, id }: { title?: ReactNode; subtitle?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string; id?: string }) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section aria-labelledby={headingId} className={cn('flex min-w-0 flex-col rounded-card border border-border bg-surface', className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pb-3 pt-4">
          <div className="min-w-0">
            {title && <h2 id={headingId} className="text-section font-semibold text-fg">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-small text-fg-muted">{subtitle}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={cn('min-w-0 flex-1', bodyClassName)}>{children}</div>
    </section>
  );
}
