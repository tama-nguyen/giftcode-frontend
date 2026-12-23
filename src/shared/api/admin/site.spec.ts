import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Schemas } from '../types';
import fixture from './__fixtures__/site.json';
import { createSpotlight, saveProfile, toSiteContent } from './site';

const put = vi.fn(async () => ({ data: {}, response: new Response() }));
const post = vi.fn(async () => ({ data: {}, response: new Response() }));
vi.mock('./http', () => ({
  adminApi: { PUT: (...args: unknown[]) => put(...(args as [])), POST: (...args: unknown[]) => post(...(args as [])) },
  unwrap: (res: { data: unknown }) => res.data,
}));

const content = () => toSiteContent(fixture as unknown as Schemas['SiteContentResponse']);

describe('admin site', () => {
  beforeEach(() => {
    put.mockClear();
    post.mockClear();
  });

  it('fills every language and field with a string', () => {
    const site = content();
    expect(site.profile.logoUrl).toBe('');
    expect(site.profile.texts.en).toEqual({ tagline: '', footerNote: '' });
    expect(site.pages[0]!.translations.vi).toEqual({ title: '', description: '', heading: '', intro: '', body: '' });
    expect(site.spotlights[0]).toMatchObject({ id: '7', gameId: '', ctaUrl: '', texts: { vi: { title: 'Sự kiện', kicker: '' } } });
  });

  it('sends null for the fields left empty', async () => {
    await saveProfile(content().profile);
    expect(put).toHaveBeenCalledWith('/api/v1/admin/site/profile', { body: expect.objectContaining({ logoUrl: null, contactEmail: null, operatorName: 'Hub', expectedUpdatedAt: '2026-12-22T00:00:00.000Z' }) });
  });

  it('creates a slide without a game or link', async () => {
    const { id: _id, ...input } = content().spotlights[0]!;
    await createSpotlight(input);
    expect(post).toHaveBeenCalledWith('/api/v1/admin/site/spotlights', { body: expect.objectContaining({ gameId: null, ctaUrl: null, imageUrl: 'https://img.example/a.jpg' }) });
  });
});
