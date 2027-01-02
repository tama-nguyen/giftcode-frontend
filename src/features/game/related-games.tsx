import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { GameCardView } from '@/entities/game/model/game-card';
import { GameIcon } from '@/features/site/game-icon';
import { fill, type Locale, type Messages } from '@/lib/i18n';

/** A game list in the rail ("Game liên quan"), as TapTap lists them: icon, name, game type, live count. Each row is a link. */
export function RelatedGames({ games, locale, m }: { games: GameCardView[]; locale: Locale; m: Messages }) {
  return (
    <List edge="flush" density="compact">
      {games.map((g) => (
        <ListItem
          key={g.slug}
          href={`/${locale}/games/${g.slug}/codes`}
          startContent={<GameIcon game={g} px={48} />}
          label={<Text weight="semibold" maxLines={1}>{g.name}</Text>}
          description={<Text type="supporting" maxLines={1}>{g.genre ?? g.developer ?? ''}</Text>}
          endContent={g.activeCodeCount > 0 ? <Badge variant="success" label={fill(m.liveCount, { n: g.activeCodeCount })} /> : undefined}
        />
      ))}
    </List>
  );
}

/** A titled panel of game rows in the rail; nothing when there are no games. */
export function GamePanel({ id, title, ...list }: { id: string; title: string; games: GameCardView[]; locale: Locale; m: Messages }) {
  if (!list.games.length) return null;
  return (
    <Card variant="muted" padding={2}>
      <VStack as="section" aria-labelledby={id} gap={1}>
        <span className="block px-2 pt-2"><Text as="h2" id={id} size="lg" weight="bold">{title}</Text></span>
        <RelatedGames {...list} />
      </VStack>
    </Card>
  );
}
