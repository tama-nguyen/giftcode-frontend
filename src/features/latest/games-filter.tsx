import { Icon } from '@astryxdesign/core/Icon';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import type { GameCardView } from '@/entities/game/model/game-card';
import { GameIcon } from '@/features/site/game-icon';
import { LayoutGrid } from '@/ui/icons/lucide';

const ICON_PX = 36;

/**
 * The games with live codes, most first, as the rail's filter: a row narrows the list to that game,
 * the first row shows every game again. The current one is marked. The first row has an icon box the size
 * of a game icon, so its label lines up with the game names below (it used to start at the row edge).
 */
export function GamesFilter({ games, current, allLabel, gamesLabel, href }: { games: GameCardView[]; current: string; allLabel: string; gamesLabel: string; href: (slug: string) => string }) {
  const total = games.reduce((n, g) => n + g.activeCodeCount, 0);
  return (
    <List edge="flush" density="compact">
      <ListItem href={href('')} isSelected={!current}
        startContent={<span className="inline-flex size-9 shrink-0 items-center justify-center" aria-hidden><Icon icon={LayoutGrid} size="md" color="secondary" /></span>}
        label={<Text weight="semibold">{allLabel}</Text>}
        description={<Text type="supporting" maxLines={1} hasTabularNumbers>{gamesLabel}</Text>}
        endContent={<Text weight="semibold" color="accent" hasTabularNumbers>{String(total)}</Text>} />
      {games.map((g) => (
        <ListItem key={g.slug} href={href(g.slug)} isSelected={current === g.slug}
          startContent={<GameIcon game={g} px={ICON_PX} />}
          label={<Text weight="semibold" maxLines={1}>{g.name}</Text>}
          description={<Text type="supporting" maxLines={1}>{g.genre ?? g.developer ?? ''}</Text>}
          endContent={<Text weight="semibold" color="accent" hasTabularNumbers>{String(g.activeCodeCount)}</Text>} />
      ))}
    </List>
  );
}
