import { describe, expect, it } from 'vitest';
import type { Placement } from '@/shared/api/contracts/admin';
import { PAGE_MAPS, SLOTS, slotOf } from './ad-slots';
import { applyMove, moveTo, occupant, refusal, unplaced } from './move-rules';

const banner = (id: string, slotKey: string, part: Partial<Placement> = {}): Placement => ({ id, slotKey, pageType: slotOf(slotKey)?.page ?? 'home', locale: null, provider: 'custom', config: {}, enabled: true, startsAt: null, endsAt: null, ...part });
const slot = (key: string) => slotOf(key)!;

describe('moving a banner', () => {
  it('goes to an empty slot of another page', () => {
    const a = banner('a', 'home-mid');
    const move = moveTo([a], a, slot('game-mid'));
    expect(move).toEqual({ pageType: 'game_detail', slotKey: 'game-mid', swapWithId: null });
    expect(applyMove([a], a, move)[0]).toMatchObject({ pageType: 'game_detail', slotKey: 'game-mid' });
  });

  it('trades places with a banner of the same language only', () => {
    const [a, b, vi] = [banner('a', 'home-mid'), banner('b', 'game-mid'), banner('v', 'game-mid', { locale: 'vi' })];
    const all = [a, b, vi];
    const move = moveTo(all, a, slot('game-mid'));
    expect(move.swapWithId).toBe('b');
    expect(applyMove(all, a, move).map((p) => p.slotKey)).toEqual(['game-mid', 'home-mid', 'game-mid']);
    expect(occupant([a, vi], a, slot('game-mid'))).toBeNull();
  });

  it('keeps AdSense out of the after-copy slot, both ways', () => {
    const [adsense, card] = [banner('a', 'game-mid', { provider: 'adsense' }), banner('b', 'after-copy')];
    const all = [adsense, card];
    expect(refusal(all, adsense, slot('after-copy'))).toContain('AdSense');
    expect(refusal(all, card, slot('game-mid'))).toContain('AdSense');
    expect(refusal(all, card, slot('home-mid'))).toBeNull();
  });

  it('refuses its own slot, and a trade that would send a banner to a slot that is gone', () => {
    const [old, b] = [banner('o', 'old-slot'), banner('b', 'home-mid')];
    expect(refusal([b], b, slot('home-mid'))).toBeTruthy();
    expect(refusal([old, b], old, slot('home-mid'))).toBeTruthy();
    expect(refusal([old, b], old, slot('list-mid'))).toBeNull();
    expect(unplaced([old, b])).toEqual([old]);
  });
});

it('every slot has a place on exactly one page map', () => {
  const drawn = PAGE_MAPS.flatMap((p) => [...p.main, ...(p.aside ?? [])].flatMap((row) => (typeof row === 'string' ? [] : [`${p.page}/${row.slot}`])));
  expect(drawn.sort()).toEqual(SLOTS.map((s) => `${s.page}/${s.key}`).sort());
});
