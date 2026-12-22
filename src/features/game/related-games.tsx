import { Badge } from '@astryxdesign/core/Badge';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import type { GameCardView } from '@/entities/game/model/game-card';
import { GameIcon } from '@/features/site/game-icon';
import { fill, type Locale, type Messages } from '@/lib/i18n';

/** "Game liên quan" in the rail, as TapTap lists them: icon, name, game type, live count. Each row is a link. */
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
