import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { type Locale, type Messages } from '@/lib/i18n';
import type { GameCardView } from '@/entities/game/model/game-card';
import { GameCover } from './game-cover';

export type GameCardData = GameCardView;
type Words = Pick<Messages, 'codes' | 'noCodesYet' | 'liveCount' | 'updated' | 'justNow' | 'minutesAgo' | 'hoursAgo' | 'daysAgo'>;

/**
 * One game, the way TapTap shows one (docs/FRONTEND.md 2b.1): the art leads; under it the name in
 * bold with game type and developer, and on the right the live-code count large in the brand colour,
 * where TapTap puts its score. No border or fill; the whole tile is one link.
 */
export function GameCard({ game, locale, m, eager = false }: { game: GameCardData; locale: Locale; m: Words; eager?: boolean }) {
  const n = game.activeCodeCount;
  const meta = [game.genre, game.developer].filter(Boolean).join(' · ');
  return (
    <ClickableCard label={game.name} href={`/${locale}/games/${game.slug}/codes`} padding={0} variant="transparent" height="100%">
      <VStack gap={3}>
        <GameCover game={game} sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" isEager={eager} />
        <HStack gap={3} align="start" justify="between">
          <VStack gap={0.5} className="min-w-0 flex-1">
            <Text size="lg" weight="bold" maxLines={1}>{game.name}</Text>
            <Text type="supporting" maxLines={1}>{meta || '\u00a0'}</Text>
          </VStack>
          {n > 0
            ? (
              <VStack gap={0} align="end" className="shrink-0">
                <Text type="supporting" size="xsm" weight="semibold">{m.codes}</Text>
                <Text size="2xl" weight="bold" color="accent" hasTabularNumbers>{String(n)}</Text>
              </VStack>
            )
            : <Text type="supporting">{m.noCodesYet}</Text>}
        </HStack>
      </VStack>
    </ClickableCard>
  );
}

export const GameGrid = ({ games, locale, m }: { games: GameCardData[]; locale: Locale; m: Words; className?: string }) => (
  <Grid columns={{ minWidth: 280, max: 3 }} columnGap={6} rowGap={8}>
    {games.map((g, i) => <GameCard key={g.slug} game={g} locale={locale} m={m} eager={i < 3} />)}
  </Grid>
);
