import { describe, expect, it } from 'vitest';
import { visibleSections } from './home-sections';

describe('visibleSections', () => {
  it("keeps the owner's order and drops disabled blocks", () => {
    const out = visibleSections([
      { key: 'latest', enabled: true, limit: 4 },
      { key: 'spotlight', enabled: false, limit: 8 },
      { key: 'trending', enabled: true, limit: 8 },
    ]);
    expect(out.map((s) => s.key)).toEqual(['latest', 'trending']);
  });
});
