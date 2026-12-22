import { Gift } from '@/ui/icons/lucide';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { accentFor } from '@/lib/accent';
import { cn } from '@/ui/lib/cn';
import type { Locale, Messages } from '@/lib/i18n';
import { ExpiryMeter, NewMark, TimeAgo } from './code-meta';
import { CodeTicket } from './code-ticket';
import { CopyButton } from './copy-button';
import { GameIcon, type IconSource } from './game-icon';
import { StatusBadge } from './status-badge';

export const copyLabels = (m: Messages) => ({ copy: m.copy, copied: m.copied, failed: m.copyFailed });

export interface CodeCardData { id?: string; gameSlug: string; gameName: string; code: string; status: string; publishedAt?: string | null; expiresAt: string | null; rewards: string | null }

/**
 * One code outside its game page. Each card takes its game's accent (wash, hover glow), the reward is the headline,
 * and the card rises into place as it scrolls into view (CSS only, off with reduced motion).
 */
export function CodeCard({ item, icon, locale, m, index = 0, className }: { item: CodeCardData; icon?: IconSource; locale: Locale; m: Messages; index?: number; className?: string }) {
  const live = item.status !== 'EXPIRED';
  const href = `/${locale}/games/${item.gameSlug}/codes`;
  const accent = accentFor(item.gameSlug, icon?.accentColor);
  return (
    <li style={{ '--accent': accent } as CSSProperties} className={cn('code-card group/card relative isolate flex min-w-0 flex-col rounded-card border border-border bg-surface motion-safe:animate-rise', STAGGER[index % STAGGER.length], className)}>
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 rounded-t-[inherit] bg-[linear-gradient(180deg,color-mix(in_oklab,var(--accent)_18%,transparent),transparent)]" />
      <div className="relative flex items-start gap-3 p-4 pb-0">
        <GameIcon game={icon ?? { slug: item.gameSlug, name: item.gameName }} px={48} className="size-12 shadow-raised" />
        <div className="min-w-0 flex-1">
          <Link href={href} className="block truncate text-base font-semibold after:absolute after:inset-0 after:rounded-[inherit] hover:text-fg-brand">{item.gameName}</Link>
          <TimeAgo iso={item.publishedAt} locale={locale} m={m} className="text-meta text-fg-muted" />
        </div>
        {live && <NewMark iso={item.publishedAt} m={m} className="relative shrink-0" />}
      </div>
      <p className="relative flex items-start gap-2 px-4 pt-3 text-base font-semibold leading-snug" title={item.rewards ?? undefined}>
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-tint-amber"><Gift className="size-3.5" aria-hidden /></span>
        <span className={cn('line-clamp-2 min-w-0', !item.rewards && 'font-semibold text-fg-subtle')}>{item.rewards ?? m.noReward}</span>
      </p>
      <div className="relative px-4 pt-3">
        <CodeTicket code={item.code} muted={!live} action={live ? <CopyButton text={item.code} labels={copyLabels(m)} giftcodeId={item.id} gameSlug={item.gameSlug} locale={locale} /> : undefined} />
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 p-4 pt-3 text-small text-fg-muted">
        <StatusBadge status={item.status} m={m} />
        <ExpiryMeter published={item.publishedAt} expires={item.expiresAt} live={live} locale={locale} m={m} />
      </div>
    </li>
  );
}

export const codeGrid = 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4 2xl:grid-cols-4';

const STAGGER = ['stagger-0', 'stagger-1', 'stagger-2', 'stagger-3', 'stagger-4', 'stagger-5'];
