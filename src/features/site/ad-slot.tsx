import type { AdsData } from '@/shared/api/public/catalog';
import { cn } from '@/ui/lib/cn';
import { env } from '@/lib/env';
import type { Messages } from '@/lib/i18n';
import { AdsenseUnit } from './adsense-unit';
import { PartnerCard } from './partner-card';
import { configText } from './partner-view';

/** Heights an AdSense unit keeps free, so the page does not jump when it fills. */
export const ADSENSE_HEIGHT = { inline: 250, stacked: 250, desktop: 600 };

const BOX = {
  // brings its own space, for a page whose blocks have none between them
  inline: 'my-8',
  // the parent stack already leaves 32px
  stacked: '',
  // stays in view while the long code list scrolls past
  desktop: 'max-xl:hidden sticky top-20',
};

/**
 * Renders only when the owner has ads on globally AND enabled a placement with this key. Never between two codes, and
 * at least 32px from the nearest copy button, so nobody opens an ad by accident.
 */
export function AdSlot({ ads, slotKey, m, variant = 'inline' }: { ads: AdsData; slotKey: string; m: Messages; variant?: keyof typeof BOX }) {
  const p = ads.enabled ? ads.placements.find((x) => x.slotKey === slotKey) : undefined;
  const box = BOX[variant];
  // an empty place leaves a hidden mark: the preview in admin finds the slots of a page by it
  const empty = <div data-ad-spot={slotKey} hidden className={box} />;
  if (!p) return empty;
  if (p.provider !== 'adsense') return <PartnerCard placement={p} m={m} className={box} />;
  const unit = configText(p.config['slotId'], 30);
  if (!env.adsenseClient || !unit) return empty;
  return (
    <aside data-ad-spot={slotKey} data-ad-unit={variant} data-slot={slotKey} aria-label={m.ads} className={cn('overflow-hidden', box)}>
      <p className="mb-2 text-center text-meta font-semibold text-fg-subtle">{m.ads}</p>
      <AdsenseUnit client={env.adsenseClient} slot={unit} height={ADSENSE_HEIGHT[variant]} />
    </aside>
  );
}
