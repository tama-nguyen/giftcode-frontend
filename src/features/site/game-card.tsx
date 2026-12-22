import Image from 'next/image';
import { Badge } from '@astryxdesign/core/Badge';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { accentFor } from '@/lib/accent';
import { timeAgo } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import { cn } from '@/ui/lib/cn';
import type { GameCardView } from '@/entities/game/model/game-card';
import { GameIcon } from './game-icon';

export type GameCardData = GameCardView;
type Words = Pick<Messages, 'codes' | 'noCodesYet' | 'liveCount' | 'updated' | 'justNow' | 'minutesAgo' | 'hoursAgo' | 'daysAgo'>;

/**
 * Game tile: the key art on top (or the game's colour with its initial), the icon overlapping it,
 * then name, live-code count and when it last changed. The whole tile is one link.
 */
export function GameCard({ game, locale, m, eager = false }: { game: GameCardData; locale: Locale; m: Words; eager?: boolean }) {
  const n = game.activeCodeCount;
  const accent = accentFor(game.slug, game.accentColor);
  return (
    <Link href={`/${locale}/games/${game.slug}/codes`} prefetch={false} className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-[translate,border-color,box-shadow] duration-normal hover:border-brand hover:shadow-float motion-safe:hover:-translate-y-0.5">
      <span
        aria-hidden
        style={{ '--accent': accent, backgroundImage: 'radial-gradient(120% 120% at 20% 0%, color-mix(in oklab, var(--accent) 70%, var(--on-overlay)), var(--accent) 60%, color-mix(in oklab, var(--accent) 65%, var(--fg)))' } as CSSProperties}
        className="relative block aspect-video overflow-hidden"
      >
        {game.coverUrl
          ? <Image unoptimized src={game.coverUrl} alt="" width={320} height={180} loading={eager ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" className="size-full object-cover transition-transform duration-slow group-hover:scale-105" />
          : <span className="grid size-full place-items-center text-title font-bold uppercase text-on-overlay/90">{game.name.trim().slice(0, 2)}</span>}
        {n > 0 && <span className="absolute right-2 top-2"><Badge variant="success" label={fill(m.liveCount, { n })} /></span>}
      </span>
      <span className="flex min-w-0 flex-1 items-start gap-2.5 p-3">
        <GameIcon game={{ ...game, coverUrl: null }} px={44} className="-mt-7 size-11 shadow-raised ring-2 ring-surface" />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 break-words text-body font-semibold leading-snug group-hover:text-fg-brand">{game.name}</span>
          <span className={cn('mt-0.5 block truncate text-meta', n > 0 ? 'text-fg-muted' : 'text-fg-subtle')}>
            {game.updatedAt ? <><span className="max-sm:hidden">{m.updated} </span><time dateTime={game.updatedAt}>{timeAgo(game.updatedAt, m)}</time></> : n > 0 ? `${n} ${m.codes}` : m.noCodesYet}
          </span>
        </span>
      </span>
    </Link>
  );
}

export const gameGrid = 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6';

export const GameGrid = ({ games, locale, m, className }: { games: GameCardData[]; locale: Locale; m: Words; className?: string }) => (
  <ul className={cn(gameGrid, className)}>{games.map((g, i) => <li key={g.slug} className="min-w-0"><GameCard game={g} locale={locale} m={m} eager={i < 4} /></li>)}</ul>
);
