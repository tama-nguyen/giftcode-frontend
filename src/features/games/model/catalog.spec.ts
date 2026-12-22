import { describe, expect, it } from 'vitest';
import type { PublicGameCard } from '@/shared/api/contracts/public';
import { GAMES_PAGE, gamesQueryString, parseGamesQuery, selectGames } from './catalog';

const game = (i: number, over: Partial<PublicGameCard> = {}): PublicGameCard => ({
  slug: `g${i}`, name: `Game ${i}`, ecosystem: 'mobile', coverUrl: null, coverAlt: null, platforms: ['android'], activeCodeCount: 0,
  contentUpdatedAt: new Date(2026, 0, i).toISOString(), isTrending: false, iconUrl: null, developer: null, categories: [], accentColor: null, ...over,
});

describe('games catalog', () => {
  it('parses and writes URL state without defaults', () => {
    const q = parseGamesQuery({ q: ' Genshin ', platform: 'pc', sort: 'alpha', page: '2' });
    expect(gamesQueryString(q)).toBe('?q=Genshin&platform=pc&sort=alpha&page=2');
    expect(gamesQueryString(parseGamesQuery({ platform: 'NOT A SLUG' }))).toBe('');
  });
  it('filters by accent-insensitive name, platform and category, then pages', () => {
    const games = [game(1, { name: 'Đấu La' }), game(2, { platforms: ['pc'] }), game(3, { categories: [{ slug: 'rpg', name: 'RPG' }] }), ...Array.from({ length: 30 }, (_, i) => game(i + 10))];
    expect(selectGames(games, parseGamesQuery({ q: 'dau la' })).items.map((g) => g.slug)).toEqual(['g1']);
    expect(selectGames(games, parseGamesQuery({ platform: 'pc' })).total).toBe(1);
    expect(selectGames(games, parseGamesQuery({ category: 'rpg' })).items[0]?.slug).toBe('g3');
    const p2 = selectGames(games, parseGamesQuery({ page: '2' }));
    expect(p2.total).toBe(33);
    expect(p2.items).toHaveLength(33 - GAMES_PAGE);
  });
});
