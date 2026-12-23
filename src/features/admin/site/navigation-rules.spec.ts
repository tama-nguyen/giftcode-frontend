import { describe, expect, it } from 'vitest';
import { toNavigation } from '@/shared/api/admin/navigation';
import { columnRequired, pageLink, placed, unusedColumns, unusedPages, validLinkUrl, validNavigation } from './navigation-rules';

const none = { vi: '', en: '' };
const nav = toNavigation({
  sidebar: [{ key: 'home', url: null, enabled: true, labels: none }],
  footer: [
    { key: 'explore', enabled: true, titles: none, links: [{ key: 'games', url: null, enabled: true, labels: none }] },
    { key: 'information', enabled: true, titles: none, links: [{ key: 'privacy', url: null, enabled: true, labels: none }, { key: null, url: 'https://a.co', enabled: true, labels: { vi: 'A', en: 'A' } }] },
  ],
}, null);

describe('menu rules', () => {
  it('accepts https and public paths only', () => {
    for (const good of ['https://a.co/x', '/', '/games/roblox', '/apis']) expect(validLinkUrl(good), good).toBe(true);
    for (const bad of ['', 'http://a.co', '//a.co', '/\\a.co', 'javascript:alert(1)', '/admin', '/admin/ads', '/api/v1']) expect(validLinkUrl(bad), bad).toBe(false);
  });

  it('knows what can still be added and what must stay', () => {
    expect(unusedPages(nav.footer)).not.toContain('games');
    expect(unusedPages(nav.footer)).toContain('terms');
    expect(unusedColumns(nav.footer)).toEqual(['genres']);
    expect(nav.footer.map(columnRequired)).toEqual([false, true]);
  });

  it('needs a name in both languages for the owner\'s own links and columns', () => {
    expect(validNavigation(nav)).toBe(true);
    const own = { id: 'x', key: null, enabled: true, titles: { vi: 'Nhóm', en: '' }, links: [pageLink('search')] };
    expect(validNavigation({ ...nav, footer: [...nav.footer, own] })).toBe(false);
  });

  it('moves an item to a place', () => {
    const list = ['a', 'b', 'c'].map((id) => ({ id }));
    expect(placed(list, 'a', 2).map((x) => x.id)).toEqual(['b', 'c', 'a']);
    expect(placed(list, 'c', 0).map((x) => x.id)).toEqual(['c', 'a', 'b']);
  });
});
