'use client';

import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { useCallback, useEffect, useState } from 'react';
import { track } from '@/lib/client';
import { useConsent } from '@/lib/consent';
import { ExternalLink, X } from '@/ui/icons/lucide';
import { onCardDue, rememberClosed } from './copy-count';
import type { PartnerView } from './partner-view';

/**
 * A labelled sponsor card after the third copy of the day (docs/plans/16). It never takes the visitor anywhere by
 * itself: the link opens only from its own button. It sits above the toast and leaves the focus where it is.
 * `asksConsent`: the consent banner uses the same corner, so the card waits until that is answered.
 */
export function SponsorCard({ partner, labels, gameSlug, locale, asksConsent }: { partner: PartnerView; labels: { open: string; close: string }; gameSlug: string; locale: string; asksConsent: boolean }) {
  const [open, setOpen] = useState(false);
  const consent = useConsent();
  const ready = !asksConsent || !!consent;

  useEffect(() => (ready ? onCardDue(() => { setOpen(true); track({ type: 'sponsor_view', gameSlug, locale }); }) : undefined), [ready, gameSlug, locale]);

  const dismiss = useCallback((type: 'sponsor_click' | 'sponsor_close') => {
    setOpen(false);
    rememberClosed();
    track({ type, gameSlug, locale });
  }, [gameSlug, locale]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismiss('sponsor_close'); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, dismiss]);

  if (!open) return null;
  return (
    <aside aria-label={partner.label} data-sponsor-card className="fixed inset-x-3 bottom-24 z-overlay sm:left-auto sm:right-6 sm:w-80">
      <Card padding={4} elevation="high">
        <VStack gap={3}>
          <HStack gap={2} align="center" justify="between">
            <Text type="supporting" weight="semibold">{partner.label}</Text>
            <Button label={labels.close} isIconOnly icon={<X className="size-4" aria-hidden />} variant="ghost" size="sm" onClick={() => dismiss('sponsor_close')} />
          </HStack>
          <VStack gap={1}>
            <Text weight="semibold" wordBreak="break-word">{partner.title}</Text>
            {partner.text && <Text type="supporting" wordBreak="break-word">{partner.text}</Text>}
          </VStack>
          <Button label={labels.open} href={partner.href} target="_blank" rel="sponsored nofollow noopener" variant="secondary" size="sm" endContent={<ExternalLink className="size-3.5" aria-hidden />} onClick={() => dismiss('sponsor_click')} />
        </VStack>
      </Card>
    </aside>
  );
}
