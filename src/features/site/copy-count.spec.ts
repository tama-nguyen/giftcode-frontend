import { describe, expect, it } from 'vitest';
import { addCopy, isDue, parseCount, type CopyCount } from './copy-count';

const NOON = new Date(2026, 11, 23, 12);
const later = (days: number) => new Date(NOON.getTime() + days * 86_400_000);
const copied = (times: number, at = NOON, from = parseCount(null)): CopyCount => Array.from({ length: times }).reduce<CopyCount>((c) => addCopy(c, at), from);

describe('sponsor card after copies', () => {
  it.each([[1, false], [2, false], [3, true], [4, true]])('after %i copies is due: %s', (times, due) => expect(isDue(copied(times), NOON)).toBe(due));

  it('starts again on a new day', () => expect(isDue(copied(2, later(1), copied(2)), later(1))).toBe(false));

  it('appears once a day', () => {
    const shown = { ...copied(3), shownOn: '2026-12-23' };
    expect(isDue(copied(1, NOON, shown), NOON)).toBe(false);
    expect(isDue(copied(3, later(1), shown), later(1))).toBe(true);
  });

  it('stays away for a week once closed', () => {
    const closed = { ...copied(3), shownOn: '2026-12-23', closedAt: NOON.getTime() };
    expect(isDue(copied(3, later(6), closed), later(6))).toBe(false);
    expect(isDue(copied(3, later(7), closed), later(7))).toBe(true);
  });

  it.each([null, '', '{', 'null', '[]', '{"day":1}', '{"day":"x","copies":"3"}'])('reads %j as nothing copied', (raw) => expect(parseCount(raw).copies).toBe(0));
});
