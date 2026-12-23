import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { ExternalLink } from '@/ui/icons/lucide';
import type { AdPlacement } from '@/shared/api/public/catalog';
import type { Messages } from '@/lib/i18n';
import { partnerView } from './partner-view';

/** A sponsor or affiliate link the owner typed in. First party, no script, no cookie, so it does not wait for consent. Only the button is a link: a thumb scrolling over the card opens nothing. */
export function PartnerCard({ placement, m, className }: { placement: AdPlacement; m: Messages; className?: string }) {
  const v = partnerView(placement, m);
  if (!v) return null;
  return (
    <aside data-ad-spot={placement.slotKey} data-slot={placement.slotKey} aria-label={v.label} className={className}>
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
