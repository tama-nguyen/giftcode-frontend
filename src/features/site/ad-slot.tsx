import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { ExternalLink } from '@/ui/icons/lucide';
import type { AdPlacement, AdsData } from '@/shared/api/public/catalog';
import { cn } from '@/ui/lib/cn';
import { env } from '@/lib/env';
import type { Messages } from '@/lib/i18n';
import { AdsenseUnit } from './adsense-unit';
import { configText, partnerView } from './partner-view';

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
  if (!p) return null;
  const box = BOX[variant];
  if (p.provider !== 'adsense') return <PartnerCard placement={p} m={m} className={box} />;
  const unit = configText(p.config['slotId'], 30);
  if (!env.adsenseClient || !unit) return null;
  return (
    <aside data-ad-unit={variant} data-slot={slotKey} aria-label={m.ads} className={cn('overflow-hidden', box)}>
      <p className="mb-2 text-center text-meta font-semibold text-fg-subtle">{m.ads}</p>
      <AdsenseUnit client={env.adsenseClient} slot={unit} height={variant === 'desktop' ? 600 : 250} />
    </aside>
  );
}

/** A sponsor or affiliate link the owner typed in. First party, no script, no cookie, so it does not wait for consent. Only the button is a link: a thumb scrolling over the card opens nothing. */
function PartnerCard({ placement, m, className }: { placement: AdPlacement; m: Messages; className?: string }) {
  const v = partnerView(placement, m);
  if (!v) return null;
  return (
    <aside data-slot={placement.slotKey} aria-label={v.label} className={className}>
      <Card variant="muted" padding={4}>
        <HStack gap={4} align="center" justify="between" wrap="wrap">
          <VStack gap={1} className="min-w-0 flex-1 basis-56">
            <Text type="supporting">{v.label}</Text>
            <Text weight="semibold" wordBreak="break-word">{v.title}</Text>
            {v.text && <Text type="supporting" wordBreak="break-word">{v.text}</Text>}
          </VStack>
          <Button label={m.sponsorOpen} href={v.href} target="_blank" rel="sponsored nofollow noopener" variant="secondary" size="sm" endContent={<ExternalLink className="size-3.5" aria-hidden />} />
        </HStack>
      </Card>
    </aside>
  );
}
