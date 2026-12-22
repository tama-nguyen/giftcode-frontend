import type { PublicGameCard } from '@/shared/api/contracts/public';

/** What a game tile shows. Pages map API rows into this; the tile never sees the API shape. */
export interface GameCardView {
  slug: string;
  name: string;
  iconUrl: string | null;
  coverUrl: string | null;
  accentColor: string | null;
  /** first game type, shown under the name ("Nhập vai") */
  genre: string | null;
  developer: string | null;
  activeCodeCount: number;
  /** last content change: the API has no "newest code at" per game yet */
  updatedAt: string | null;
}

export const toGameCardView = (g: PublicGameCard): GameCardView => ({
  slug: g.slug, name: g.name, iconUrl: g.iconUrl, coverUrl: g.coverUrl, accentColor: g.accentColor,
  genre: g.categories?.[0]?.name ?? null, developer: g.developer ?? null,
  activeCodeCount: g.activeCodeCount, updatedAt: g.contentUpdatedAt ?? null,
});
