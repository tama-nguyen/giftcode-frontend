import { fill, type Locale, type Messages } from '@/lib/i18n';
import type { SpotlightSlide } from '@/shared/api/public/site';
import { SpotlightCarousel } from './spotlight-carousel';

const MAX_SLIDES = 6;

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
