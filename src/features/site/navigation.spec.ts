import { describe, expect, it } from 'vitest';
import { t } from '@/lib/i18n';
import { toSite } from '@/shared/api/public/site';
import { footerColumns, mobileLinks, sidebarEntries, sidebarRuns, smallPrint } from './navigation';

const m = t('vi');
const nav = toSite(null).navigation;
const entry = (part: object) => ({ key: null, url: null, label: null, ...part });

describe('built-in menus', () => {
  it('has the pages, then the game types', () => {
    const runs = sidebarRuns(sidebarEntries(nav, 'vi', m));
    expect(runs.map((r) => r.items.map((i) => i.key))).toEqual([['home', 'games', 'latest', 'trending'], ['genre', 'theme', 'ecosystem']]);
    expect(runs[0]!.items[0]).toMatchObject({ href: '/vi', label: m.home });
  });

  it('gives the phone the same links without home, anime after games', () => {
    const anime = { key: null, href: '/vi/games/anime', label: 'Anime', external: false };
    const entries = sidebarEntries(nav, 'vi', m);
    expect(mobileLinks(entries, anime).map((l) => l.href)).toEqual(['/vi/games', '/vi/games/anime', '/vi/latest', '/vi/trending']);
    expect(mobileLinks(entries, null)).toHaveLength(3);
  });

  it('has three footer columns and drops genres when there are none', () => {
    const genres = [{ href: '/vi/games/rpg', name: 'Nhập vai' }];
    expect(footerColumns(nav, genres, 'vi', m).map((c) => c.title)).toEqual([m.explore, m.genres, m.information]);
    expect(footerColumns(nav, [], 'vi', m)).toHaveLength(2);
    expect(smallPrint(nav, 'vi', m).map((l) => l.key)).toEqual(['about', 'contact', 'privacy', 'terms', 'disclaimer']);
  });
});

describe('the owner\'s changes', () => {
  it('uses new names, keeps the order and gives a path of this site the language', () => {
    const own = { sidebar: [entry({ key: 'genre' }), entry({ key: 'games', label: 'Kho game' }), entry({ url: '/games/roblox', label: 'Roblox' }), entry({ url: 'https://a.co', label: 'Chat' }), entry({ key: 'later' })], footer: [] };
    const entries = sidebarEntries(own, 'en', m);
    expect(sidebarRuns(entries).map((r) => r.kind)).toEqual(['group', 'link']);
    expect(entries.slice(1)).toEqual([
      { kind: 'link', key: 'games', label: 'Kho game', href: '/en/games', external: false },
      { kind: 'link', key: null, label: 'Roblox', href: '/en/games/roblox', external: false },
      { kind: 'link', key: null, label: 'Chat', href: 'https://a.co', external: true },
    ]);
  });
});
