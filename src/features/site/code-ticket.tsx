import type { ReactNode } from 'react';
import { cn } from '@/ui/lib/cn';

/** The code as a tear-off ticket: dashed edge, a punched notch, the copy button as the stub. The site's one recurring motif. */
export function CodeTicket({ code, muted = false, action, className }: { code: string; muted?: boolean; action?: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'code-ticket relative flex min-w-0 flex-wrap items-center gap-2 rounded-control border border-dashed py-1.5 pl-4 pr-1.5',
        'before:absolute before:-left-[7px] before:top-1/2 before:size-3 before:-translate-y-1/2 before:rounded-full before:border before:border-dashed before:border-inherit before:bg-surface before:[clip-path:inset(0_0_0_50%)]',
        muted ? 'border-border-strong bg-surface-sunken' : 'border-brand bg-brand-subtle',
        !action && 'pr-4',
        className,
      )}
    >
      <code className={cn('min-w-0 flex-1 select-all break-all py-1.5 font-mono text-base font-bold leading-tight tracking-wide', muted ? 'text-fg-muted line-through decoration-1' : 'text-fg-brand')}>{code}</code>
      {action}
    </div>
  );
}
