import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import type { GameCardView } from '@/entities/game/model/game-card';
import { GameIcon } from '@/features/site/game-icon';

/**
 * The games with live codes, most first, as the rail's filter: a row narrows the list to that game,
 * the first row shows every game again. The current one is marked.
 */
export function GamesFilter({ games, current, allLabel, href }: { games: GameCardView[]; current: string; allLabel: string; href: (slug: string) => string }) {
  const total = games.reduce((n, g) => n + g.activeCodeCount, 0);
  return (
    <List edge="flush" density="compact">
      <ListItem href={href('')} isSelected={!current} label={<Text weight="semibold">{allLabel}</Text>}
        endContent={<Text weight="semibold" color="accent" hasTabularNumbers>{String(total)}</Text>} />
      {games.map((g) => (
        <ListItem key={g.slug} href={href(g.slug)} isSelected={current === g.slug}
          startContent={<GameIcon game={g} px={36} />}
          label={<Text weight="semibold" maxLines={1}>{g.name}</Text>}
          description={<Text type="supporting" maxLines={1}>{g.genre ?? g.developer ?? ''}</Text>}
          endContent={<Text weight="semibold" color="accent" hasTabularNumbers>{String(g.activeCodeCount)}</Text>} />
      ))}
    </List>
  );
}
