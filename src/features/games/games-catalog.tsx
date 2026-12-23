import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { VStack } from '@astryxdesign/core/VStack';
import type { ReactNode } from 'react';
import { toGameCardView } from '@/entities/game/model/game-card';
import { GameGrid } from '@/features/site/game-card';
import { ListPager } from '@/features/site/list-pager';
import type { Locale, Messages } from '@/lib/i18n';
import { platformName } from '@/lib/taxonomy';
import type { PublicGameCard } from '@/shared/api/contracts/public';
import { SearchX } from '@/ui/icons/lucide';
import { GAMES_PAGE, gamesQueryString, optionsFrom, selectGames, type GamesQuery } from './model/catalog';
import { GamesFilters } from './games-filters';

/** Games shown before the optional mid-list slot (an ad): two full rows on a wide screen. */
const HEAD = 12;

/** The games list with its filters, for /games and the landing pages (which fix one filter). Server-rendered per URL. */
export function GamesCatalog({ games, query, locale, m, base, fixed, midSlot }: { games: PublicGameCard[]; query: GamesQuery; locale: Locale; m: Messages; base: string; fixed?: 'platform' | 'category'; midSlot?: ReactNode }) {
  const { items, total } = selectGames(games, query);
  const { platforms, categories } = optionsFrom(games, platformName);
  const views = items.map(toGameCardView);
  const filtered = gamesQueryString({ ...query, page: 1 }) !== '';
  return (
    <section id="games-list" className="scroll-mt-20">
      <VStack gap={4}>
        <GamesFilters query={query} platforms={platforms} categories={categories} fixed={fixed} total={total} base={base} m={m} />
        {items.length === 0
          ? <EmptyState icon={<SearchX className="size-8" aria-hidden />} title={m.noGames} headingLevel={2} actions={filtered ? <Button label={m.clearFilters} href={base} variant="secondary" /> : undefined} />
          : (
            <VStack gap={3}>
              <GameGrid games={views.slice(0, HEAD)} locale={locale} m={m} />
              {midSlot && views.length > HEAD && midSlot}
              {views.length > HEAD && <GameGrid games={views.slice(HEAD)} locale={locale} m={m} />}
            </VStack>
          )}
        <ListPager page={query.page} total={total} pageSize={GAMES_PAGE} query={gamesQueryString(query).slice(1)} anchor="games-list" m={m} />
      </VStack>
    </section>
  );
}
