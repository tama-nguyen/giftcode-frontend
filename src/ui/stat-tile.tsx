import Link from 'next/link';
import type { ComponentType, ReactNode, SVGProps } from 'react';
import { cn } from '@/ui/lib/cn';

type Tone = 'brand' | 'success' | 'warning' | 'danger' | 'info';
const ICON_TONE: Record<Tone, string> = { brand: 'bg-brand-subtle text-fg-brand', success: 'bg-success-subtle text-success', warning: 'bg-warning-subtle text-warning', danger: 'bg-danger-subtle text-danger', info: 'bg-info-subtle text-info' };

/** Values drawn as a small line; the last point is the newest. */
function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const max = Math.max(1, ...values);
  const step = 100 / (values.length - 1);
  const points = values.map((v, i) => `${(i * step).toFixed(2)},${(30 - (v / max) * 26).toFixed(2)}`).join(' ');
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-8 w-24 shrink-0 overflow-visible" aria-hidden>
      <polyline points={`0,32 ${points} 100,32`} fill="var(--brand-subtle)" stroke="none" />
      <polyline points={points} fill="none" stroke="var(--chart-1)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * A KPI tile (Astryx has no metric card): label, the figure in tabular numbers, a hint line, an
 * optional sparkline; the whole tile links to the list behind the figure.
 */
export function StatTile({ label, value, hint, href, tone = 'brand', icon: Icon, spark, alert }: { label: string; value: string; hint?: ReactNode; href: string; tone?: Tone; icon: ComponentType<SVGProps<SVGSVGElement>>; spark?: number[]; alert?: boolean }) {
  return (
    <Link href={href} className={cn('group flex min-w-0 flex-col gap-3 rounded-card border border-border bg-surface p-4 transition-colors duration-fast hover:border-border-strong hover:bg-surface-hover', alert && 'border-warning')}>
      <span className="flex items-center justify-between gap-3">
        <span className="truncate text-small font-medium text-fg-muted">{label}</span>
        <span className={cn('grid size-8 shrink-0 place-items-center rounded-control', ICON_TONE[tone])}><Icon className="size-4" aria-hidden /></span>
      </span>
      <span className="flex items-end justify-between gap-3">
        <span className="text-display-num font-semibold leading-none tracking-tight text-fg tabular-nums">{value}</span>
        {spark && <Sparkline values={spark} />}
      </span>
      {hint && <span className="truncate text-meta text-fg-muted">{hint}</span>}
    </Link>
  );
}
