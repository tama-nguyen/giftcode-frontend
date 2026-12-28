import { LOCALES, type Locale } from '@/shared/api/contracts/locale';
import type { PublicGameCard } from '@/shared/api/contracts/public';
import { byEcosystemOrder, ecosystemName } from './taxonomy';

/** A landing page for fewer games than this would be thin content, so it does not exist. */
export const HUB_MIN_GAMES = 3;

export interface Hub { kind: 'category' | 'ecosystem'; slug: string; name: string; count: number }

/** Landing pages at /games/{slug}, derived from the published games: one per category and ecosystem with enough games. */
export function hubsFrom(games: PublicGameCard[], locale: Locale): Hub[] {
  const categories = new Map<string, Hub>();
  const ecosystems = new Map<string, Hub>();
  const add = (map: Map<string, Hub>, kind: Hub['kind'], slug: string, name: string) => {
    const hub = map.get(slug) ?? { kind, slug, name, count: 0 };
    hub.count += 1;
    map.set(slug, hub);
  };
  for (const g of games) {
    add(ecosystems, 'ecosystem', g.ecosystem, ecosystemName(g.ecosystem, locale));
    for (const c of g.categories ?? []) add(categories, 'category', c.slug, c.name);
  }
  const enough = (h: Hub) => h.count >= HUB_MIN_GAMES;
  const cats = [...categories.values()].filter(enough).filter((c) => !ecosystems.has(c.slug)).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const ecos = [...ecosystems.values()].filter(enough).sort((a, b) => byEcosystemOrder(a.slug, b.slug));
  return [...ecos, ...cats];
}

export const inHub = (g: PublicGameCard, hub: Pick<Hub, 'kind' | 'slug'>) => (hub.kind === 'ecosystem' ? g.ecosystem === hub.slug : (g.categories ?? []).some((c) => c.slug === hub.slug));

/** Name as it reads inside a sentence: "nhập vai", but still "Roblox" and "MOBA". */
export const inlineName = (hub: Hub) => (hub.kind === 'category' && /^\p{Lu}\p{Ll}/u.test(hub.name) ? hub.name.charAt(0).toLowerCase() + hub.name.slice(1) : hub.name);

/** The category the home page and menu put forward. */
export const ANIME = 'anime';

/** Categories that say what a game looks or feels like, not how it plays. */
const THEMES: ReadonlySet<string> = new Set(['anime', 'fantasy', 'sci-fi', 'historical', 'martial-arts', 'horror']);

export type HubGroupKey = 'genre' | 'theme' | 'ecosystem';
export interface HubGroup { key: HubGroupKey; hubs: Hub[]; more: boolean }

/** The landing pages in three short lists for the side menu, biggest first; `more` when a list was cut to `limit`. */
export function hubGroups(hubs: Hub[], limit = 6): HubGroup[] {
  const of = (h: Hub): HubGroupKey => (h.kind === 'ecosystem' ? 'ecosystem' : THEMES.has(h.slug) ? 'theme' : 'genre');
  return (['genre', 'theme', 'ecosystem'] as const)
    .map((key) => ({ key, all: hubs.filter((h) => of(h) === key) }))
    .filter((g) => g.all.length > 0)
    .map(({ key, all }) => ({ key, hubs: all.slice(0, limit), more: all.length > limit }));
}

/** A game as the sitemap knows it: when its content last changed and the languages its page is indexed in. */
export interface IndexedGame { slug: string; lastModified: string; locales: readonly Locale[] }

/**
 * What a hub may tell search engines (plan 19, 5.1 and 5.4): the languages at least half of its indexed games
 * are indexed in (the English "Vietnamese games" hub lists pages that are mostly in Vietnamese), and when its
 * newest game changed. Games without live codes are not in the sitemap and do not count.
 */
export function hubIndex(hub: Pick<Hub, 'kind' | 'slug'>, games: PublicGameCard[], indexed: readonly IndexedGame[]): { locales: Locale[]; lastModified?: string } {
  const bySlug = new Map(indexed.map((g) => [g.slug, g]));
  const members = games.filter((g) => inHub(g, hub)).flatMap((g) => bySlug.get(g.slug) ?? []);
  if (!members.length) return { locales: [...LOCALES] };
  const locales = LOCALES.filter((l) => members.filter((g) => g.locales.includes(l)).length * 2 >= members.length);
  const lastModified = members.reduce((max, g) => (g.lastModified > max ? g.lastModified : max), '');
  return { locales, lastModified };
}
