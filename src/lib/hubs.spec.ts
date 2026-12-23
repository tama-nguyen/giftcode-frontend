import { describe, expect, it } from 'vitest';
import { hubGroups, type Hub } from './hubs';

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
