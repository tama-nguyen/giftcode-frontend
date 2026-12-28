import { describe, expect, it } from 'vitest';
import type { PublicGameDetail } from '@/shared/api/contracts/public';
import { t } from './i18n';
import { alternates, gameLd, gameModified, gamePageTitle, jsonLd, latestLd } from './seo';

const code = (over: object) => ({ id: '1', code: 'ABC', status: 'ACTIVE', rewards: [], regionScope: 'global', platformScope: 'all', serverScope: 'all', minRequirements: null, publishedAt: null, expiresAt: null, lastVerifiedAt: null, sources: [], feedback: { worked: 0, failed: 0 }, ...over });
const game = {
  slug: 'genshin-impact', name: 'Genshin Impact', ecosystem: 'hoyoverse', coverUrl: null, coverAlt: null, platforms: ['pc'], activeCodeCount: 1, contentUpdatedAt: '2026-12-01T00:00:00Z', isTrending: false,
  iconUrl: null, developer: 'HoYoverse', categories: [], accentColor: null, tagline: null, guide: null, stats: { topRewards: [] }, publisher: null, releaseDate: null, officialUrl: null, store: {},
  description: '', redeemInstructions: '', officialRedeemUrl: null, faq: [{ q: 'Q?', a: 'A.' }], seoTitle: null, seoDescription: null, altNames: [],
  codes: { live: [code({ publishedAt: '2026-12-20T00:00:00Z', lastVerifiedAt: '2026-12-21T00:00:00Z' })], expired: [] }, related: [], availableLocales: ['vi', 'en'], adsEnabled: true,
} as unknown as PublicGameDetail;

describe('structured data', () => {
  it('dates a game page by its newest real change, not by a re-check', () => expect(gameModified(game)).toBe('2026-12-20T00:00:00Z'));

  it('puts the month of the last real change into an owner title', () => {
    expect(gamePageTitle({ ...game, seoTitle: 'Code G {month}' }, 'vi', t('vi'))).toBe('Code G tháng 12/2026');
    expect(gamePageTitle({ ...game, seoTitle: 'G codes ({month})' }, 'en', t('en'))).toBe('G codes (December 2026)');
  });

  it('keeps an owner title without {month} as typed, and builds one when there is none', () => {
    expect(gamePageTitle({ ...game, seoTitle: 'My title' }, 'en', t('en'))).toBe('My title');
    expect(gamePageTitle(game, 'en', t('en'))).toBe('Genshin Impact Codes (December 2026)');
  });

  it('describes a game page with breadcrumb, page, game and code list; no FAQ, as the page shows none', () => {
    const ld = gameLd(game, 'vi', t('vi')) as Record<string, unknown>[];
    expect(ld.map((d) => d['@type'])).toEqual(['BreadcrumbList', 'WebPage', 'VideoGame', 'ItemList']);
    for (const d of ld) expect(d['@context']).toBe('https://schema.org');
    expect(ld[1]).toMatchObject({ dateModified: '2026-12-20T00:00:00Z', inLanguage: 'vi' });
    expect(ld[3]).toMatchObject({ numberOfItems: 1, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'ABC' }] });
  });

  it('lists the latest codes with a link to each game page', () => {
    const ld = latestLd([{ gameSlug: 'g', gameName: 'Game', code: 'X1' }], 'en', 'Latest');
    expect(ld).toMatchObject({ '@type': 'ItemList', numberOfItems: 1, itemListElement: [{ position: 1, name: 'X1 · Game' }] });
    expect(ld.itemListElement[0]!.url).toMatch(/\/en\/games\/g\/codes$/);
  });

  it('never lets data close the script tag', () => expect(jsonLd({ a: '</script>' })).not.toContain('</script'));
});

describe('alternates', () => {
  it('points x-default at English when the page has it, else at the language it is written in', () => {
    expect(alternates('en', '/games/x/codes', ['vi', 'en'])?.languages).toMatchObject({ 'x-default': expect.stringMatching(/\/en\/games\/x\/codes$/) });
    const vietnameseOnly = alternates('en', '/games/x/codes', ['vi'])?.languages as Record<string, string>;
    expect(Object.keys(vietnameseOnly)).toEqual(['vi', 'x-default']);
    expect(vietnameseOnly['x-default']).toMatch(/\/vi\/games\/x\/codes$/);
  });
});
