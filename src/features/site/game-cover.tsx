import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Card } from '@astryxdesign/core/Card';
import { Center } from '@astryxdesign/core/Center';
import Image from 'next/image';
import { GameIcon, type IconSource } from './game-icon';

type CardVariant = 'blue' | 'cyan' | 'green' | 'orange' | 'pink' | 'purple' | 'red' | 'teal' | 'yellow';
const FALLBACK: CardVariant[] = ['purple', 'blue', 'teal', 'pink', 'orange', 'cyan', 'green', 'red', 'yellow'];

/** A stable Astryx colour for a game without cover art, picked from its slug. */
export function fallbackVariant(slug: string): CardVariant {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return FALLBACK[h % FALLBACK.length]!;
}

/**
 * The game's art at a fixed ratio, with rounded corners (docs/FRONTEND.md 2b.1). Without cover art
 * it shows the game's icon large on an Astryx colour picked from the slug, so every tile still
 * looks finished. Decorative: the name is always written next to it.
 */
export function GameCover({ game, ratio = 16 / 9, sizes, isEager = false }: { game: IconSource; ratio?: number; sizes: string; isEager?: boolean }) {
  return (
    <Card padding={0} variant={game.coverUrl ? 'muted' : fallbackVariant(game.slug)}>
      <AspectRatio ratio={ratio} fit="cover">
        {game.coverUrl
          ? <Image unoptimized src={game.coverUrl} alt="" fill sizes={sizes} loading={isEager ? 'eager' : 'lazy'} referrerPolicy="no-referrer" className="object-cover" />
          : <Center height="100%"><GameIcon game={game} px={72} /></Center>}
      </AspectRatio>
    </Card>
  );
}
