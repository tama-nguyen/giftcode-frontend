'use client';

import { HStack } from '@astryxdesign/core/HStack';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Text } from '@astryxdesign/core/Text';
import { useState } from 'react';
import { clientId, track } from '@/lib/client';
import { gaReportExpired } from '@/lib/ga-events';
import { sendFeedback } from '@/shared/api/public/actions';
import type { FeedbackKind } from '@/shared/api/contracts/public';
import { Check, Flag, ThumbsUp } from '@/ui/icons/lucide';

export type FeedbackLabels = { feedback: string; worked: string; reportExpired: string; thanks: string };

/** "Did it work?" beside Copy: two quiet icons with tooltips. A check replaces both once sent. */
export function FeedbackIcons({ giftcodeId, gameSlug, locale, labels }: { giftcodeId: string; gameSlug: string; locale: string; labels: FeedbackLabels }) {
  const [sent, setSent] = useState(false);
  async function send(kind: FeedbackKind) {
    setSent(true);
    track({ type: 'feedback_submit', giftcodeId, gameSlug, locale });
    if (kind === 'expired') gaReportExpired(gameSlug);
    await sendFeedback({ giftcodeId, kind, locale, clientId: clientId() });
  }
  if (sent) return <Text type="supporting" role="status"><Check className="inline size-4" aria-hidden /> {labels.thanks}</Text>;
  return (
    <HStack gap={0.5} role="group" aria-label={labels.feedback}>
      <IconButton label={labels.worked} tooltip={labels.worked} variant="ghost" size="sm" icon={<ThumbsUp className="size-4" aria-hidden />} onClick={() => send('worked')} />
      <IconButton label={labels.reportExpired} tooltip={labels.reportExpired} variant="ghost" size="sm" icon={<Flag className="size-4" aria-hidden />} onClick={() => send('expired')} />
    </HStack>
  );
}
