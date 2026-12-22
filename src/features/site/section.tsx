import { ArrowRight } from '@/ui/icons/lucide';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/ui/lib/cn';

/** Full-width band with a heading row. `tone="tint"` gives the light grey band that separates neighbours. */
export function Section({ id, eyebrow, title, subtitle, more, tone = 'plain', children, className }: {
  id: string; eyebrow?: string; title: string; subtitle?: string; more?: { href: string; label: string }; tone?: 'plain' | 'tint'; children: ReactNode; className?: string;
}) {
  return (
    <section aria-labelledby={id} className={cn('py-10 sm:py-16', tone === 'tint' && 'border-y border-border bg-surface', className)}>
      <div className="shell">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-8">
          <div className="min-w-0">
            {eyebrow && <p className="mb-1 text-small font-semibold text-fg-brand">{eyebrow}</p>}
            <h2 id={id} className="text-title font-bold tracking-tight sm:text-display">{title}</h2>
            {subtitle && <p className="mt-1.5 max-w-xl text-base text-fg-muted">{subtitle}</p>}
          </div>
          {more && <Link href={more.href} className="group inline-flex min-h-10 items-center gap-1.5 text-body font-semibold text-fg-brand hover:underline">{more.label}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></Link>}
        </div>
        {children}
      </div>
    </section>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="pb-5 pt-6 sm:pb-8 sm:pt-10">
      <h1 className="text-title font-bold tracking-tight sm:text-display">{title}</h1>
      {subtitle && <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-fg-muted">{subtitle}</p>}
      {children}
    </header>
  );
}
