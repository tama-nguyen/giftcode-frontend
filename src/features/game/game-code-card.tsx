'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import type { CSSProperties } from 'react';
import { CopyButton } from '@/features/site/copy-button';
import { FeedbackButtons } from '@/features/site/feedback-buttons';
import { StatusBadge } from '@/features/site/status-badge';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import { CheckCheck, Clock, ExternalLink, Gift, Globe2, ShieldCheck, ThumbsUp } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';
import type { CodeCardView } from './model/code-view';
import { markCopied, useWasCopied } from './model/copied-store';
import { RewardChip } from './reward-chip';

/** Literal class names, so Tailwind sees every one of them. */
const STAGGER = ['stagger-0', 'stagger-1', 'stagger-2', 'stagger-3', 'stagger-4', 'stagger-5', 'stagger-6', 'stagger-7'];
const EXPIRY_TONE = { none: 'text-fg-subtle', ok: 'text-fg-muted', soon: 'font-semibold text-warning', urgent: 'font-semibold text-danger', over: 'text-fg-subtle' } as const;

/**
 * One code on its game page: the code big and in mono with the Copy button beside it, rewards as
 * tinted chips, then status, expiry, freshness and where it came from. Copying shows a toast that
 * offers the official redeem page, and remembers the code on this device.
 */
export function GameCodeCard({ c, gameSlug, locale, m, redeemUrl, index }: { c: CodeCardView; gameSlug: string; locale: Locale; m: Messages; redeemUrl: string | null; index: number }) {
  const showToast = useToast();
  const copiedBefore = useWasCopied(gameSlug, c.id);
  function onCopied() {
    markCopied(gameSlug, c.id);
    showToast({
      body: fill(m.copiedToast, { code: c.code }),
      uniqueID: 'code-copied',
      autoHideDuration: 6000,
      endContent: redeemUrl ? <Button label={m.openRedeem} href={redeemUrl} target="_blank" rel="noopener nofollow" size="sm" variant="secondary" endContent={<ExternalLink className="size-3.5" aria-hidden />} /> : undefined,
    });
  }
  return (
    <li
      data-code={c.code}
      style={{ '--accent': 'var(--brand)' } as CSSProperties}
      className={cn('code-card relative isolate flex min-w-0 flex-col rounded-card border border-border bg-surface p-4 motion-safe:animate-rise sm:p-5', STAGGER[index])}
    >
      {c.isNew && <span className="absolute -top-2.5 right-4 rounded-full bg-hot px-2.5 py-0.5 text-meta font-bold uppercase tracking-wider text-on-hot shadow-raised">{m.newBadge}</span>}

      <div className="code-ticket flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
        <code className={cn('min-w-0 flex-1 select-all break-all font-mono text-section font-bold tracking-wide sm:text-title', c.live ? 'text-fg' : 'text-fg-muted line-through decoration-1')}>{c.code}</code>
        {c.live && <CopyButton text={c.code} labels={{ copy: m.copy, copied: m.copied, failed: m.copyFailed }} giftcodeId={c.id} gameSlug={gameSlug} locale={locale} onCopied={onCopied} />}
      </div>

      {c.rewards.length > 0
        ? <ul aria-label={m.reward} className="mt-3 flex flex-wrap gap-1.5">{c.rewards.map((r, i) => <RewardChip key={`${r.name}-${i}`} {...r} m={m} muted={!c.live} />)}</ul>
        : <p className="mt-3 inline-flex items-center gap-1.5 text-small text-fg-subtle"><Gift className="size-4" aria-hidden />{m.noReward}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-small text-fg-muted">
        <StatusBadge status={c.status} m={m} />
        {copiedBefore && <Badge variant="info" label={m.copiedBefore} icon={<CheckCheck className="size-3.5" aria-hidden />} />}
        <span className={cn('inline-flex items-center gap-1', EXPIRY_TONE[c.expiry.tone])}>
          <Clock className="size-3.5 shrink-0" aria-hidden />
          {c.expiry.iso ? <time dateTime={c.expiry.iso}>{c.expiry.text}</time> : c.expiry.text}
        </span>
        {c.region && <span className="inline-flex items-center gap-1"><Globe2 className="size-3.5" aria-hidden /><span className="sr-only">{m.region}: </span>{c.region}</span>}
        {c.posted && <time dateTime={c.posted.iso} title={c.posted.iso}>{c.posted.text}</time>}
        {c.verified && <span className="inline-flex items-center gap-1"><ShieldCheck className="size-3.5 text-success" aria-hidden /><time dateTime={c.verified.iso}>{c.verified.text}</time></span>}
        {c.worked && <span className={cn('inline-flex items-center gap-1 font-semibold', c.worked.pct >= 70 ? 'text-success' : c.worked.pct >= 40 ? 'text-warning' : 'text-danger')}><ThumbsUp className="size-3.5" aria-hidden />{fill(m.workedScore, { pct: c.worked.pct, n: c.worked.n })}</span>}
        {c.source && (
          <span className="min-w-0 break-words">
            {m.source}: {c.source.url ? <a href={c.source.url} target="_blank" rel="noopener noreferrer nofollow" className="font-medium underline decoration-border-strong underline-offset-2 hover:text-fg">{c.source.label}</a> : c.source.label}
            {c.source.reliability && <> · <span className={c.source.reliability === 'official' || c.source.reliability === 'trusted' ? 'font-semibold text-success' : undefined}>{m[`reliable_${c.source.reliability}` as keyof Messages]}</span></>}
          </span>
        )}
      </div>

      {c.live && <div className="mt-2 border-t border-border pt-2"><FeedbackButtons giftcodeId={c.id} gameSlug={gameSlug} locale={locale} labels={{ group: m.feedbackLabel, worked: m.worked, failed: m.didntWork, thanks: m.thanks }} /></div>}
    </li>
  );
}
