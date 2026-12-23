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

  it('sends a language marked for removal as null, whatever its fields hold', () => {
    const body = gameBody(form([['slug', 'a'], ['name_vi', 'Game'], ['name_en', 'Game'], ['removeTranslation_en', 'on']]), true);
    expect(body['translations']).toMatchObject({ en: null, vi: { name: 'Game' } });
  });

  it('sends back the stored texts the form does not edit, and the licence', () => {
    const kept = { requirements: 'Cấp 10', releasePattern: 'Hằng tháng', troubleshooting: [], redeemImages: [{ step: 1, mediaId: '7' }] };
    const saved = { vi: { name: 'Game', altNames: [], description: '', redeemInstructions: '', tagline: '', guide: '', faq: [], seoTitle: null, seoDescription: null, kept } };
    const body = gameBody(form([['slug', 'a'], ['name_vi', 'Game'], ['vnLicense', 'licensed'], ['vnLicenseRef', '1/QĐ']]), true, saved);
    expect(body).toMatchObject({ vnLicense: 'licensed', vnLicenseRef: '1/QĐ', translations: { vi: kept } });
  });

  it('splits alt names on commas and new lines', () => {
    expect(splitList('Chú Thuật Hồi Chiến, JJK\nPhantom Parade,, ')).toEqual(['Chú Thuật Hồi Chiến', 'JJK', 'Phantom Parade']);
  });

  it('leaves empty optional fields out when creating and clears them when editing', () => {
    const f = form([['slug', 'My-Game'], ['name_vi', 'Game'], ['developer', ''], ['platform', 'ios'], ['platform', 'android']]);
    const created = gameBody(f, false);
    expect(created).toMatchObject({ slug: 'my-game', ecosystem: 'other', platformSlugs: ['ios', 'android'] });
    expect(created).not.toHaveProperty('store');
    expect(created).not.toHaveProperty('screenshots');
    expect(created['developer']).toBeUndefined();
    expect(Object.keys(created['translations'] as object)).toEqual(['vi']);
    const edited = gameBody(f, true);
    expect(edited['developer']).toBeNull();
    expect(edited['screenshots']).toEqual([]);
    expect(edited).not.toHaveProperty('coverMediaId');
    expect(edited['accentColor']).toBeNull();
    expect(edited['store']).toEqual({ appStoreId: null, googlePlayId: null, robloxPlaceId: null, steamAppId: null });
  });

  it('sends every field the API accepts, under its API names', () => {
    const f = form([
      ['slug', 'game'], ['category', 'rpg'], ['bannerUrl', 'https://cdn.example/b.png'], ['screenshots', ' https://cdn.example/1.png?a=1,2 \n\nhttps://cdn.example/2.png '],
      ['removeCover', 'on'], ['name_en', 'Game'], ['seoTitle_en', ''],
    ]);
    expect(gameBody(f, true)).toMatchObject({
      categorySlugs: ['rpg'], platformSlugs: [], bannerUrl: 'https://cdn.example/b.png', screenshots: ['https://cdn.example/1.png?a=1,2', 'https://cdn.example/2.png'], coverMediaId: null,
      translations: { en: { name: 'Game', seoTitle: null } },
    });
  });
});
