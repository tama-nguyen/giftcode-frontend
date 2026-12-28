import type { GameCardView } from '@/entities/game/model/game-card';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import type { SpotlightSlide } from '@/shared/api/public/site';
import { SpotlightCarousel } from './spotlight-carousel';

/** The owner asked for ten games in the home slider (2026-12-28). */
export const MAX_SLIDES = 10;

/**
 * The admin's own slides come first; when there are fewer than the section allows, popular games with a
 * wide picture fill the rest, so the hero never shows one or two slides only. A game already featured by
 * the admin is not repeated.
 */
export function withGameSlides(own: SpotlightSlide[], games: GameCardView[], locale: Locale, m: Messages, max: number = MAX_SLIDES): SpotlightSlide[] {
  const taken = new Set(own.map((s) => s.ctaUrl?.match(/\/games\/([^/?#]+)/)?.[1]).filter(Boolean));
  const extra: SpotlightSlide[] = [];
  for (const g of games) {
    if (!g.coverUrl || g.activeCodeCount === 0 || taken.has(g.slug)) continue;
    taken.add(g.slug);
    extra.push({
      id: `game-${g.slug}`, imageUrl: g.coverUrl, logoUrl: null, kicker: m.trendingNow,
      title: g.name, description: [g.genre, g.developer].filter(Boolean).join(' · ') || null,
      ctaLabel: null, ctaUrl: `/${locale}/games/${g.slug}/codes`, activeCodeCount: g.activeCodeCount,
    });
  }
  return [...own, ...extra].slice(0, max);
}

/** Server side of the home hero: translates and formats, so only the carousel itself runs in the browser. */
export function Spotlight({ slides, limit, locale, m }: { slides: SpotlightSlide[]; limit: number; locale: Locale; m: Messages }) {
  const shown = slides.slice(0, Math.min(limit, MAX_SLIDES));
  if (!shown.length) return null;
  const views = shown.map((s, i) => ({
    ...s,
    kicker: s.kicker?.toLocaleUpperCase(locale) ?? null,
    name: s.title ?? fill(m.spotlightSlideOf, { n: i + 1, m: shown.length }),
    cta: s.ctaLabel ?? m.spotlightCta,
    codes: s.activeCodeCount > 0 ? fill(m.liveCodesStat, { n: s.activeCodeCount }) : null,
  }));
  return (
    <div className="shell pt-4 sm:pt-6">
      <SpotlightCarousel slides={views} labels={{ region: m.spotlightRegion, slideOf: m.spotlightSlideOf }} />
    </div>
  );
}
