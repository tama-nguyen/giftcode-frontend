import { Avatar } from '@astryxdesign/core/Avatar';

export type IconSource = { slug: string; name: string; iconUrl?: string | null; coverUrl?: string | null; accentColor?: string | null };

const SIZES = [16, 20, 24, 28, 32, 36, 40, 48, 60, 64, 72, 96, 128] as const;
type AvatarPx = (typeof SIZES)[number];
const nearest = (px: number): AvatarPx => SIZES.reduce((best, s) => (Math.abs(s - px) < Math.abs(best - px) ? s : best), SIZES[0]);

/**
 * Square game icon: Astryx Avatar with the store icon, its initials when there is none. Decorative,
 * because the game's name is always written next to it.
 */
export function GameIcon({ game, px }: { game: IconSource; px: number; className?: string; eager?: boolean }) {
  return <Avatar src={game.iconUrl ?? undefined} name={game.name} alt="" shape="rounded" size={nearest(px)} tooltip={false} />;
}
