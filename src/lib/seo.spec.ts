import { describe, expect, it } from 'vitest';
import type { PublicGameDetail } from '@/shared/api/contracts/public';
import { t } from './i18n';
import { alternates, gameDescription, gameLd, gameModified, gamePageTitle, homeDescription, jsonLd, latestLd, siteLd, splitBrand } from './seo';

const code = (over: object) => ({ id: '1', code: 'ABC', status: 'ACTIVE', rewards: [], regionScope: 'global', platformScope: 'all', serverScope: 'all', minRequirements: null, publishedAt: null, expiresAt: null, lastVerifiedAt: null, sources: [], feedback: { worked: 0, failed: 0 }, ...over });
const game = {
  slug: 'genshin-impact', name: 'Genshin Impact', ecosystem: 'hoyoverse', coverUrl: null, coverAlt: null, platforms: ['pc'], activeCodeCount: 1, contentUpdatedAt: '2026-12-01T00:00:00Z', isTrending: false,
  iconUrl: null, developer: 'HoYoverse', categories: [], accentColor: null, tagline: null, guide: null, stats: { topRewards: [] }, publisher: null, releaseDate: null, officialUrl: null, store: {},
  description: '', redeemInstructions: '', officialRedeemUrl: null, faq: [{ q: 'Q?', a: 'A.' }], seoTitle: null, seoDescription: null, altNames: [],
  codes: { live: [code({ publishedAt: '2026-12-20T00:00:00Z', lastVerifiedAt: '2026-12-21T00:00:00Z' })], expired: [] }, related: [], samePublisher: [], availableLocales: ['vi', 'en'], adsEnabled: true,
} as unknown as PublicGameDetail;

describe('structured data', () => {
  it('dates a game page by its newest real change, not by a re-check', () => expect(gameModified(game)).toBe('2026-12-20T00:00:00Z'));

  it('puts the month of the last real change into an owner title', () => {
    expect(gamePageTitle({ ...game, seoTitle: 'Code G {month}' }, 'vi', t('vi'))).toBe('Code G tháng 12/2026');
    expect(gamePageTitle({ ...game, seoTitle: 'G codes ({month})' }, 'en', t('en'))).toBe('G codes (December 2026)');
  });

  it('keeps an owner title without {month} as typed, and builds one when there is none', () => {
    expect(gamePageTitle({ ...game, seoTitle: 'My title' }, 'en', t('en'))).toBe('My title');
    expect(gamePageTitle(game, 'en', t('en'))).toBe('Genshin Impact Codes (December 2026) – 1 code');
    expect(gamePageTitle(game, 'vi', t('vi'))).toBe('Code Genshin Impact mới nhất tháng 12/2026 – 1 giftcode còn hạn');
  });

  it('drops the count from a title when there is no live code or the name is long', () => {
    expect(gamePageTitle({ ...game, codes: { live: [], expired: [] } }, 'en', t('en'))).toBe('Genshin Impact Codes (December 2026)');
    const name = 'A very long game name that fills';
    expect(gamePageTitle({ ...game, name }, 'en', t('en'))).toBe(`${name} Codes (December 2026)`);
    expect(gamePageTitle({ ...game, codes: { live: [], expired: [] } }, 'vi', t('vi'))).toBe('Code Genshin Impact mới nhất tháng 12/2026');
    expect(gamePageTitle({ ...game, name }, 'vi', t('vi'))).toBe(`Code ${name} mới nhất tháng 12/2026`);
  });

  it('names up to three rewards in the description, unless the owner wrote one', () => {
    const topRewards = ['a', 'b', 'c', 'd'].map((itemName) => ({ itemName, total: null, codes: 1 }));
    const rich = { ...game, stats: { ...game.stats, topRewards } };
    expect(gameDescription(rich, 'en', t('en'))).toBe('1 Genshin Impact code, updated Dec 20, 2026: a, b, c. Copy in one tap.');
    expect(gameDescription(game, 'vi', t('vi'))).toContain('Xem phần thưởng');
    expect(gameDescription({ ...rich, seoDescription: 'Mine' }, 'vi', t('vi'))).toBe('Mine');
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

describe('home page', () => {
  const g = (slug: string, activeCodeCount: number) => ({ slug, name: slug.toUpperCase(), activeCodeCount });

  it('describes the home page with the games that have codes, trending first', () => {
    const games = [g('a', 1), g('b', 5), g('c', 2), g('d', 0)];
    expect(homeDescription(t('en'), games, [g('a', 1), g('b', 5)], [g('b', 5), g('d', 0), g('c', 2)]))
      .toBe('New codes every day for 3 games like B, A, C. Copy in one tap, with rewards and expiry dates shown.');
    expect(homeDescription(t('vi'), [], [], [])).toBeNull();
  });

  it('gives search engines the site name, its spaced form and the organisation', () => {
    const [site, org] = siteLd({ siteName: 'CodeHunt', logoUrl: null }, 'vi');
    expect(site).toMatchObject({ '@type': 'WebSite', name: 'CodeHunt', alternateName: 'Code Hunt', inLanguage: 'vi', potentialAction: { target: expect.stringMatching(/\/vi\/search\?q=\{search_term_string\}$/) } });
    expect(org).toMatchObject({ '@type': 'Organization', logo: expect.stringMatching(/\/icon\.svg$/) });
    expect(splitBrand('Codehunt')).toBeUndefined();
  });
});
