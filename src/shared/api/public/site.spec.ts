import { describe, expect, it, vi } from 'vitest';
import { env } from '@/lib/env';
import type { Schemas } from '@/shared/api/types';
import { getSite, SECTION_KEYS, toSite } from './site';

const response: Schemas['PublicSiteResponse'] = {
  siteName: 'My Codes', logoUrl: '/media/2026-12/logo.png', ogImageUrl: null, contactEmail: null, operatorName: null, tagline: 'Hi', footerNote: '  ',
  socials: [{ kind: 'x', url: 'https://x.com/a' }, { kind: 'other', url: 'javascript:alert(1)' }],
  sections: [{ key: 'latest', enabled: true, limit: 4 }, { key: 'unknown', enabled: true, limit: 4 }, { key: 'trending', enabled: false, limit: 8 }],
  pages: [{ key: 'about', title: 'About us', description: null, heading: null, intro: null, body: 'One\n\nTwo', ogImageUrl: null, updatedAt: '2026-12-23T00:00:00Z' }],
  spotlights: [{ id: '1', imageUrl: 'https://img.test/a.jpg', logoUrl: null, kicker: null, title: null, description: null, ctaLabel: null, ctaUrl: null, game: null }],
  tracking: { ga4MeasurementId: '', googleAdsId: 'AW-123456', googleAdsLabel: 'abcdef', gtmContainerId: '' },
  navigation: { sidebar: [{ key: 'home', url: null, label: 'Start' }], footer: [] },
};

describe('toSite', () => {
  it('falls back to the built-in site when the API gives nothing', () => {
    const site = toSite(null);
    expect(site.siteName).toBe(env.siteName);
    expect(site.sections.map((s) => s.key)).toEqual([...SECTION_KEYS]);
    expect(site.spotlights).toEqual([]);
    expect(site.pages).toEqual({});
    expect(site.tracking).toEqual({ gaId: env.gaId, adsId: '', adsLabel: '', gtmId: '' });
  });

  it('keeps the saved content, dropping blanks, unknown sections and unsafe links', () => {
    const site = toSite(response);
    expect(site).toMatchObject({ siteName: 'My Codes', tagline: 'Hi', footerNote: null, logoUrl: '/media/2026-12/logo.png' });
    expect(site.socials).toEqual([{ kind: 'x', url: 'https://x.com/a' }]);
    expect(site.sections.map((s) => s.key)).toEqual(['latest', 'trending']);
    expect(site.pages.about).toMatchObject({ title: 'About us', description: null, body: 'One\n\nTwo' });
    expect(site.spotlights[0]).toMatchObject({ id: '1', activeCodeCount: 0 });
    expect(site.navigation.sidebar).toEqual([{ key: 'home', url: null, label: 'Start' }]);
    expect(site.tracking).toMatchObject({ adsId: 'AW-123456', adsLabel: 'abcdef', gaId: env.gaId });
  });
});

describe('getSite', () => {
  it('throws on a server error rather than caching the built-in defaults', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('down', { status: 503 })));
    await expect(getSite('vi')).rejects.toThrow(/503/);
    vi.unstubAllGlobals();
  });
});
