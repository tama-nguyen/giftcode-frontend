import { describe, expect, it } from 'vitest';
import { formatFaq, gameBody, parseFaq, splitList } from './game-form-body';

const form = (entries: [string, string][]) => { const f = new FormData(); for (const [k, v] of entries) f.append(k, v); return f; };

describe('game form body', () => {
  it('parses FAQ blocks and drops blocks without an answer', () => {
    expect(parseFaq('Hỏi: Code ở đâu?\nĐáp: Trong cài đặt.\n\nChỉ có câu hỏi\n\nQ2\nA2 dòng 1\nA2 dòng 2')).toEqual([
      { q: 'Code ở đâu?', a: 'Trong cài đặt.' }, { q: 'Q2', a: 'A2 dòng 1\nA2 dòng 2' },
    ]);
    expect(parseFaq(formatFaq([{ q: 'a', a: 'b' }]))).toEqual([{ q: 'a', a: 'b' }]);
  });

  it('splits alt names on commas and new lines', () => {
    expect(splitList('Chú Thuật Hồi Chiến, JJK\nPhantom Parade,, ')).toEqual(['Chú Thuật Hồi Chiến', 'JJK', 'Phantom Parade']);
  });

  it('leaves empty optional fields out when creating and clears them when editing', () => {
    const f = form([['slug', 'My-Game'], ['name_vi', 'Game'], ['developer', ''], ['platform', 'ios'], ['platform', 'android']]);
    const created = gameBody(f, false);
    expect(created).toMatchObject({ slug: 'my-game', ecosystem: 'other', platformSlugs: ['ios', 'android'] });
    expect(created).not.toHaveProperty('store');
    expect(created['developer']).toBeUndefined();
    expect(Object.keys(created['translations'] as object)).toEqual(['vi']);
    const edited = gameBody(f, true);
    expect(edited['developer']).toBeNull();
    expect(edited['accentColor']).toBeNull();
    expect(edited['store']).toEqual({ appStoreId: null, googlePlayId: null, robloxPlaceId: null, steamAppId: null });
  });
});
