import { Globe2, MonitorSmartphone, Server, ThumbsUp } from '@/ui/icons/lucide';
import type { CSSProperties } from 'react';
import { cn } from '@/ui/lib/cn';
import { expiryProgress, formatDate, isFresh, timeAgo, workedShare } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import { Expiry } from './expiry';

/** "Đăng 2 giờ trước" with the exact time for machines and on hover. Rendered on the server: at most one ISR period old. */
export function TimeAgo({ iso, locale, m, className }: { iso: string | null | undefined; locale: Locale; m: Messages; className?: string }) {
  if (!iso) return null;
  return <time dateTime={iso} title={formatDate(iso, locale)} className={className}>{fill(m.postedAgo, { time: timeAgo(iso, m) })}</time>;
}

/** Small "Mới" mark for codes published in the last 24 hours. The ring pulses only when motion is allowed. */
export function NewMark({ iso, m, className }: { iso: string | null | undefined; m: Messages; className?: string }) {
  if (!isFresh(iso)) return null;
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-hot px-2 py-0.5 text-meta font-bold uppercase tracking-wider text-on-hot', className)}>
      <span className="relative flex size-1.5" aria-hidden><span className="absolute inset-0 rounded-full bg-on-hot motion-safe:animate-ping" /><span className="relative size-1.5 rounded-full bg-on-hot" /></span>
      {m.newBadge}
    </span>
  );
}

const BAR: Record<string, string> = { ok: 'bg-success', soon: 'bg-warning', urgent: 'bg-danger motion-safe:animate-pulse', over: 'bg-fg-subtle' };

/** Expiry date in words, and under it the share of the code's life that is left: green, amber in the last 3 days, red in the last day. */
export function ExpiryMeter({ published, expires, live, locale, m }: { published: string | null | undefined; expires: string | null; live: boolean; locale: Locale; m: Messages }) {
  const p = live ? expiryProgress(published, expires) : null;
  if (!expires) return null;
  return (
    <div className="min-w-0 flex-1 basis-40">
      <Expiry iso={expires} live={live} locale={locale} m={m} />
      {p && (
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken" role="meter" aria-label={m.expiryLeft} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p.left * 100)}>
          <div className={cn('h-full w-full origin-left rounded-full', BAR[p.level])} style={{ transform: `scaleX(${p.left.toFixed(3)})` } as CSSProperties} />
        </div>
      )}
    </div>
  );
}

/** Region, platform and server, shown only when the code is limited to one. */
export function ScopeChips({ region, platform, server, m }: { region?: string; platform?: string; server?: string; m: Messages }) {
  const chips = [
    region && region !== 'global' ? { icon: Globe2, label: m.region, value: region } : null,
    platform && platform !== 'all' ? { icon: MonitorSmartphone, label: m.platform, value: platform } : null,
    server && server !== 'all' ? { icon: Server, label: m.server, value: server } : null,
  ].filter((c) => c !== null);
  if (!chips.length) return null;
  return <>{chips.map((c) => <span key={c.label} className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-1.5 py-0.5 text-meta font-semibold"><c.icon className="size-3.5 text-fg-subtle" aria-hidden /><span className="sr-only">{c.label}: </span>{c.value.toUpperCase()}</span>)}</>;
}

/** "86% dùng được · 7 lượt", from player reports, once there are at least three. */
export function WorkedScore({ feedback, m }: { feedback: { worked: number; failed: number } | undefined; m: Messages }) {
  const s = workedShare(feedback);
  if (!s) return null;
  return <span className={cn('inline-flex items-center gap-1 font-semibold', s.pct >= 70 ? 'text-success' : s.pct >= 40 ? 'text-warning' : 'text-danger')}><ThumbsUp className="size-3.5" aria-hidden />{fill(m.workedScore, { pct: s.pct, n: s.n })}</span>;
}
