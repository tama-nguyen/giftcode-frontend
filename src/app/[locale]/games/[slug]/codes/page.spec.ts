import { describe, expect, it, vi } from 'vitest';

const game = {
  slug: 'free-fire', name: 'Free Fire', seoTitle: null, seoDescription: null, contentUpdatedAt: '2026-12-01T00:00:00Z',
  codes: { live: [], expired: [] }, stats: { topRewards: [] }, availableLocales: ['vi', 'en'],
};
vi.mock('@/shared/api/public/catalog', () => ({ getGame: async () => game, getSitemap: async () => null, getAds: async () => null, resolveSlug: async () => null, NO_ADS: {} }));
vi.mock('@/shared/api/public/site', () => ({ getSite: async () => ({ siteName: 'CodeHunt' }) }));

const { generateMetadata } = await import('./page');
const meta = (search: Record<string, string> = {}) => generateMetadata({ params: Promise.resolve({ locale: 'vi', slug: 'free-fire' }), searchParams: Promise.resolve(search) });

describe('a game with no live codes', () => {
  it('is indexable on its plain page', async () => expect((await meta()).robots).toBeUndefined());
  it('still keeps filtered views out of the index', async () => expect((await meta({ q: 'gem' })).robots).toEqual({ index: false, follow: true }));
});
