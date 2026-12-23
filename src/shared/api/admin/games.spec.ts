import { describe, expect, it } from 'vitest';
import type { Schemas } from '../types';
import { toGameDetail, toGameRow } from './games';

const item: Schemas['GameListItemResponse'] = {
  id: '1', slug: 'genshin-impact', name: 'Genshin Impact', status: 'published', ecosystem: 'hoyoverse', isTrending: true, adsEnabled: true, contentUpdatedAt: null,
  activeCodes: 3, pendingCodes: 0, locales: ['vi'], iconUrl: null, developer: null, accentColor: null, catalogManaged: false,
  vnLicense: 'unknown', vnLicenseRef: null, contentComplete: false,
};

const detail: Schemas['AdminGameResponse'] = {
  id: '1', slug: 'genshin-impact', status: 'draft', ecosystem: 'hoyoverse', officialRedeemUrl: null, codesCaseSensitive: false, codePattern: null, autoPublishOfficial: false, unknownAfterDays: 30,
  isTrending: false, adsEnabled: true, accentColor: null, developer: null, publisher: null, releaseDate: null, officialUrl: null, iconUrl: null, bannerUrl: null, screenshots: [],
  store: { appStoreId: null, googlePlayId: null, robloxPlaceId: null, steamAppId: null }, catalogManaged: false, publishedAt: null, contentUpdatedAt: null, vnLicense: 'licensed', vnLicenseRef: '1/QĐ', contentComplete: false,
  translations: [{ locale: 'vi', name: 'Genshin', altNames: ['GI'], description: '', redeemInstructions: '', faq: [{ q: 'a', a: 'b' }], tagline: '', guide: '', seoTitle: null, seoDescription: null,
    requirements: 'Cấp 10', releasePattern: '', troubleshooting: [{ q: 'c', a: 'd' }], redeemImages: [{ step: 1, mediaId: '7', url: null }] }],
  links: [{ id: '9', label: 'HoYoLAB', url: 'https://hoyolab.com', kind: 'official', enabled: true, sort: 0, lastCheckedAt: null }],
  platformSlugs: ['ios'], categorySlugs: ['rpg'], cover: null,
};

describe('admin games mapping', () => {
  it('keeps counts as numbers in a list row', () => {
    expect(toGameRow(item).activeCodes).toBe(3);
  });

  it('keys translations by locale and renames the term slug lists', () => {
    const game = toGameDetail(detail);
    expect(game.translations.vi?.altNames).toEqual(['GI']);
    expect(game.translations.en).toBeUndefined();
    expect(game.translations.vi?.kept).toEqual({ requirements: 'Cấp 10', releasePattern: '', troubleshooting: [{ q: 'c', a: 'd' }], redeemImages: [{ step: 1, mediaId: '7' }] });
    expect(game.platforms).toEqual(['ios']);
    expect(game.categories).toEqual(['rpg']);
    expect(game.links[0]?.lastCheckedAt).toBeNull();
  });
});
