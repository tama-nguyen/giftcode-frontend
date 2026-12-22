import type { ReactNode } from 'react';
import { cn } from '@/ui/lib/cn';

/**
 * The frame every admin list uses: a filter bar, the Astryx Table in a bordered surface whose own
 * box scrolls (sideways on a phone, down with a sticky header on a long page), and a footer with
 * the count and pagination. The page itself never scrolls sideways.
 */
export function Collection({ toolbar, children, footer, label, className }: { toolbar?: ReactNode; children: ReactNode; footer?: ReactNode; label?: string; className?: string }) {
  return (
    <section aria-label={label} className={cn('min-w-0 overflow-hidden rounded-card border border-border bg-surface', className)}>
      {toolbar && <div className="flex flex-wrap items-end gap-3 border-b border-border p-3 sm:p-4">{toolbar}</div>}
      <div className="sticky-table min-w-0">{children}</div>
      {footer && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-small text-fg-muted">{footer}</div>}
    </section>
  );
}
