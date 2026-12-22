import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { inHub, type Hub } from '@/lib/hubs';
import type { PublicGameCard } from '@/shared/api/contracts/public';
import type { Locale, Messages } from '@/lib/i18n';
import { GameIcon } from './game-icon';

/**
 * Landing-page tiles, built like the game tiles: a plain clickable card with the type's name, its game count
 * and the real icons of three games inside it. No tints, so the home page reads as one system.
 */
export function HubTiles({ hubs, games, locale, m }: { hubs: Hub[]; games: PublicGameCard[]; locale: Locale; m: Messages }) {
  return (
    <Grid columns={{ minWidth: 240, max: 4 }} gap={3}>
      {hubs.map((h) => (
        <ClickableCard key={h.slug} label={h.name} href={`/${locale}/games/${h.slug}`} padding={3} height="100%">
          <HStack gap={3} align="center" justify="between">
            <VStack gap={0.5} className="min-w-0">
              <Text weight="semibold" maxLines={1}>{h.name}</Text>
              <Text type="supporting" hasTabularNumbers>{`${h.count} ${m.gamesCount}`}</Text>
            </VStack>
            <HStack gap={1} align="center" aria-hidden>
              {games.filter((g) => inHub(g, h)).slice(0, 3).map((g) => <GameIcon key={g.slug} game={g} px={32} />)}
            </HStack>
          </HStack>
        </ClickableCard>
      ))}
    </Grid>
  );
}
