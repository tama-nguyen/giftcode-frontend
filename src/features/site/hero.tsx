import Link from 'next/link';
import type { Locale, Messages } from '@/lib/i18n';
import { Archive, Copy, UserRoundX } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';
import { GameIcon, type IconSource } from './game-icon';
import { SearchForm } from './search-form';

/** One full class string per spot: Tailwind only generates names it can read in the source. */
const TILES = [
  { box: '-left-10 -top-10 -rotate-6 bg-tint-amber', icon: 'bottom-6 right-6 rotate-6', delay: 'stagger-1' },
  { box: '-right-10 -top-10 rotate-6 bg-tint-mint', icon: 'bottom-6 left-6 -rotate-6', delay: 'stagger-2' },
  { box: '-bottom-10 -left-10 rotate-6 bg-tint-rose', icon: 'right-6 top-6 -rotate-6', delay: 'stagger-3' },
  { box: '-bottom-10 -right-10 -rotate-6 bg-tint-sky', icon: 'left-6 top-6 rotate-6', delay: 'stagger-4' },
];

/** Pastel tiles with real game icons in the corners; desktop only, so a phone gets straight to the codes. */
function HeroTiles({ games }: { games: IconSource[] }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 max-lg:hidden">
      {TILES.map((t, i) => games[i] && (
        <div key={i} className={cn('absolute size-40 rounded-dialog motion-safe:animate-pop', t.box, t.delay)}>
          <GameIcon game={games[i]} px={80} eager className={cn('absolute size-20 shadow-float', t.icon)} />
        </div>
      ))}
    </div>
  );
}

/** Title, search and a few shortcuts. Short on a phone: the newest code has to show without scrolling. */
export function Hero({ locale, m, iconGames, quickGames }: { locale: Locale; m: Messages; iconGames: IconSource[]; quickGames: IconSource[] }) {
  const facts = [{ icon: UserRoundX, text: m.heroFact1 }, { icon: Copy, text: m.heroFact2 }, { icon: Archive, text: m.heroFact3 }];
  return (
    <div className="shell pt-3 sm:pt-6">
      <section className="relative isolate overflow-hidden rounded-dialog border border-border bg-surface-sunken px-4 py-6 text-center sm:px-10 sm:py-12 lg:py-16">
        <HeroTiles games={iconGames} />
        <div className="relative mx-auto max-w-2xl">
          <h1 className="text-title font-bold tracking-tight motion-safe:animate-rise sm:text-display lg:text-hero">{m.heroTitle}</h1>
          <p className="mx-auto mt-2 max-w-xl text-body leading-relaxed text-fg-muted motion-safe:animate-rise stagger-1 max-sm:line-clamp-2 sm:mt-4 sm:text-base">{m.heroSub}</p>
          <SearchForm locale={locale} m={m} className="mx-auto mt-4 max-w-xl motion-safe:animate-rise stagger-2 sm:mt-7" />
          {quickGames.length > 0 && (
            <ul className="mt-4 flex flex-wrap justify-center gap-2 motion-safe:animate-rise stagger-3 max-sm:hidden">
              {quickGames.map((g) => (
                <li key={g.slug}>
                  <Link href={`/${locale}/games/${g.slug}/codes`} className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-surface pl-1.5 pr-3.5 text-small font-semibold transition-colors duration-fast hover:border-border-strong hover:bg-surface-hover">
                    <GameIcon game={g} px={28} eager className="size-7 rounded-full" /><span className="max-w-40 truncate">{g.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <ul className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-2.5 border-t border-border pt-6 text-small font-semibold text-fg-muted motion-safe:animate-rise stagger-4 max-sm:hidden">
            {facts.map(({ icon: Icon, text }) => <li key={text} className="inline-flex items-center gap-2"><Icon className="size-4 text-fg-brand" aria-hidden />{text}</li>)}
          </ul>
        </div>
      </section>
    </div>
  );
}
