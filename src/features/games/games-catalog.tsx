import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import type { ReactNode } from 'react';
import { toGameCardView } from '@/entities/game/model/game-card';
import { GameCard, gameGrid } from '@/features/site/game-card';
import { ListPager } from '@/features/game/list-pager';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import { platformName } from '@/lib/taxonomy';
import type { PublicGameCard } from '@/shared/api/contracts/public';
import { SearchX } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';
import { GAMES_PAGE, gamesQueryString, optionsFrom, selectGames, type GamesQuery } from './model/catalog';
import { GamesFilters } from './games-filters';

/** The games list with its filters, for /games and the landing pages (which fix one filter). Server-rendered per URL. */
export function GamesCatalog({ games, query, locale, m, base, fixed, midSlot }: { games: PublicGameCard[]; query: GamesQuery; locale: Locale; m: Messages; base: string; fixed?: 'platform' | 'category'; midSlot?: ReactNode }) {
  const { items, total } = selectGames(games, query);
  const { platforms, categories } = optionsFrom(games, platformName);
  const head = items.slice(0, 12);
  const tail = items.slice(12);
  const card = (g: PublicGameCard, i: number) => <li key={g.slug} className="min-w-0 motion-safe:animate-rise"><GameCard game={toGameCardView(g)} locale={locale} m={m} eager={i < 4} /></li>;
  const filtered = gamesQueryString({ ...query, page: 1 }) !== '';
  return (
    <div id="games-list" className="scroll-mt-20">
      <GamesFilters query={query} platforms={platforms} categories={categories} fixed={fixed} total={total} m={m} />
      <div className="my-4 flex min-h-9 items-center justify-between gap-3">
        <p role="status" className="text-body font-semibold tabular-nums text-fg-muted">{fill(m.gamesShown, { n: total })}</p>
        {filtered && <Button label={m.clearFilters} href={base} variant="ghost" size="sm" />}
      </div>
      {items.length === 0
        ? <div className="rounded-card border border-dashed border-border-strong bg-surface py-8"><EmptyState icon={<SearchX className="size-8" aria-hidden />} title={m.noGames} headingLevel={2} actions={filtered ? <Button label={m.clearFilters} href={base} variant="secondary" /> : undefined} /></div>
        : (
          <>
            <ul className={gameGrid}>{head.map(card)}</ul>
            {midSlot && tail.length > 0 && midSlot}
            {tail.length > 0 && <ul className={cn(gameGrid, 'mt-3')}>{tail.map((g, i) => card(g, i + 12))}</ul>}
          </>
        )}
      <ListPager page={query.page} total={total} pageSize={GAMES_PAGE} query={gamesQueryString(query).slice(1)} anchor="games-list" m={m} />
    </div>
  );
}
