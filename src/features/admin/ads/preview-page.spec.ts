import { describe, expect, it } from 'vitest';
import type { GameItem, Placement } from '@/shared/api/contracts/admin';
import { slotOf } from './ad-slots';
import { previewPath, sampleGame, shownIn } from './preview-page';

const game = (slug: string, part: Partial<GameItem> = {}) => ({ slug, status: 'published', adsEnabled: true, activeCodes: 1, locales: ['vi', 'en'], ...part }) as GameItem;
const banner = (id: string, part: Partial<Placement> = {}): Placement => ({ id, slotKey: 'home-mid', pageType: 'home', locale: null, provider: 'custom', config: {}, enabled: true, startsAt: null, endsAt: null, ...part });

describe('the page to preview', () => {
  it('takes the published game with the most codes in this language', () => {
    const games = [game('few'), game('most', { activeCodes: 9 }), game('draft', { status: 'draft', activeCodes: 50 }), game('no-ads', { adsEnabled: false, activeCodes: 50 }), game('en', { locales: ['en'], activeCodes: 50 })];
    expect(sampleGame(games, 'vi')?.slug).toBe('most');
    expect(previewPath('game_detail', 'en', games)).toBe('/en/games/en/codes');
    expect(previewPath('game_detail', 'vi', [])).toBeNull();
    expect(['home', 'game_list', 'latest', 'trending'].map((p) => previewPath(p as 'home', 'vi', []))).toEqual(['/vi', '/vi/games', '/vi/latest', '/vi/trending']);
  });
});

describe('the banner shown in a slot', () => {
  const home = slotOf('home-mid')!;
  it('prefers one that is on, then the one made for the language', () => {
    const [all, vi, off] = [banner('all'), banner('vi', { locale: 'vi' }), banner('off', { locale: 'vi', enabled: false })];
    expect(shownIn([all, vi], home, 'vi')?.id).toBe('vi');
    expect(shownIn([all, vi], home, 'en')?.id).toBe('all');
    expect(shownIn([all, off], home, 'vi')?.id).toBe('all');
    expect(shownIn([off], home, 'vi')?.id).toBe('off');
    expect(shownIn([off], home, 'en')).toBeNull();
  });
});
