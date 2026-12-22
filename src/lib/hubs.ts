import type { Locale } from '@/shared/api/contracts/locale';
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
