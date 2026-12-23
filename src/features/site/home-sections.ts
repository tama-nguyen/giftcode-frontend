import type { HomeSection } from '@/shared/api/public/site';

/** The home page's blocks in the owner's order, without the ones switched off. */
export const visibleSections = (sections: readonly HomeSection[]) => sections.filter((s) => s.enabled);
