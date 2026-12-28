import { describe, expect, it } from 'vitest';
import type { PublicGameCard } from '@/shared/api/contracts/public';
import { hubGroups, hubIndex, type Hub } from './hubs';

const hub = (slug: string, kind: Hub['kind'] = 'category'): Hub => ({ kind, slug, name: slug, count: 3 });

describe('hubGroups', () => {
  it('splits landing pages into genres, themes and ecosystems, in that order', () => {
    const groups = hubGroups([hub('roblox', 'ecosystem'), hub('anime'), hub('rpg')]);
    expect(groups.map((g) => [g.key, g.hubs.map((h) => h.slug)])).toEqual([['genre', ['rpg']], ['theme', ['anime']], ['ecosystem', ['roblox']]]);
  });

  it('cuts a long list, says so, and leaves out an empty group', () => {
    const groups = hubGroups([hub('rpg'), hub('action'), hub('moba')], 2);
    expect(groups).toMatchObject([{ key: 'genre', more: true, hubs: [{ slug: 'rpg' }, { slug: 'action' }] }]);
  });
});

describe('hubIndex', () => {
  const card = (slug: string, ecosystem: string) => ({ slug, ecosystem, categories: [] }) as unknown as PublicGameCard;
  const games = [card('a', 'vn'), card('b', 'vn'), card('c', 'vn'), card('w', 'mobile')];
  const hub = { kind: 'ecosystem', slug: 'vn' } as const;

  it('keeps only the languages at least half of its indexed games are in, and dates it by its newest game', () => {
    const indexed = [
      { slug: 'a', lastModified: '2026-12-20T00:00:00Z', locales: ['vi'] as const },
      { slug: 'b', lastModified: '2026-12-27T00:00:00Z', locales: ['vi'] as const },
      { slug: 'c', lastModified: '2026-12-01T00:00:00Z', locales: ['vi', 'en'] as const },
      { slug: 'w', lastModified: '2026-12-28T00:00:00Z', locales: ['en'] as const },
    ];
    expect(hubIndex(hub, games, indexed)).toEqual({ locales: ['vi'], lastModified: '2026-12-27T00:00:00Z' });
  });

  it('keeps every language when none of its games is in the sitemap yet', () => {
    expect(hubIndex(hub, games, [])).toEqual({ locales: ['vi', 'en'] });
  });
});
