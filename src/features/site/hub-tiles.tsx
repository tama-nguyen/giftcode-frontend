import Link from 'next/link';
import { cn } from '@/ui/lib/cn';
import { inHub, type Hub } from '@/lib/hubs';
import type { PublicGameCard } from '@/shared/api/contracts/public';
import type { Locale, Messages } from '@/lib/i18n';
import { GameIcon } from './game-icon';

const TINTS = ['bg-tint-amber', 'bg-tint-mint', 'bg-tint-rose', 'bg-tint-sky'];

/** Pastel tiles leading to the landing pages, each showing three icons of games really inside it. */
export function HubTiles({ hubs, games, locale, m }: { hubs: Hub[]; games: PublicGameCard[]; locale: Locale; m: Messages }) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {hubs.map((h, i) => (
        <li key={h.slug} className="min-w-0">
          <Link href={`/${locale}/games/${h.slug}`} className={cn('group flex h-full min-h-36 flex-col justify-between overflow-hidden rounded-card p-4 transition-transform duration-normal motion-safe:hover:-translate-y-0.5 sm:p-5', TINTS[i % TINTS.length])}>
            <span><span className="block break-words font-bold leading-tight tracking-tight sm:text-section">{h.name}</span><span className="mt-0.5 block text-small font-semibold text-fg/75">{h.count} {m.gamesCount}</span></span>
            <span aria-hidden className="mt-4 flex justify-end">
              {games.filter((g) => inHub(g, h)).slice(0, 3).map((g) => <GameIcon key={g.slug} game={g} px={48} className="-ml-2.5 size-11 border-2 border-surface transition-transform group-hover:translate-x-0.5 sm:size-12" />)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
