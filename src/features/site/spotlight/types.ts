import type { SpotlightSlide } from '@/shared/api/public/site';

export type SlideView = SpotlightSlide & { cta: string; codes: string | null; name: string };
export type SpotlightLabels = { region: string; slideOf: string };
