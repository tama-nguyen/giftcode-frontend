import { describe, expect, it } from 'vitest';
import { t } from '@/lib/i18n';
import type { GameCardView } from '@/entities/game/model/game-card';
import { MAX_SLIDES, withGameSlides } from './spotlight';

const game = (slug: string, over: Partial<GameCardView> = {}) => ({ slug, name: slug, coverUrl: `https://img.test/${slug}.jpg`, activeCodeCount: 3, genre: 'RPG', developer: 'Dev', ...over }) as GameCardView;
const own = { id: '1', imageUrl: 'https://img.test/own.jpg', logoUrl: null, kicker: null, title: 'Own', description: null, ctaLabel: null, ctaUrl: '/vi/games/a/codes', activeCodeCount: 1 };

describe('withGameSlides', () => {
  it('keeps the admin slides first and fills up to ten with games that have a picture and live codes', () => {
    const games = [game('a'), game('a'), game('b', { coverUrl: null }), game('c', { activeCodeCount: 0 }), ...Array.from({ length: 20 }, (_, i) => game(`g${i}`))];
    const slides = withGameSlides([own], games, 'vi', t('vi'));
    expect(slides).toHaveLength(MAX_SLIDES);
    expect(slides[0]).toBe(own);
    expect(slides.map((s) => s.id)).not.toContain('game-a');
    expect(slides.map((s) => s.id)).not.toContain('game-b');
    expect(slides.map((s) => s.id)).not.toContain('game-c');
    expect(slides[1]).toMatchObject({ ctaUrl: '/vi/games/g0/codes', description: 'RPG · Dev' });
  });
});
