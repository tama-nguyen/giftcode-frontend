'use client';

import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Text } from '@astryxdesign/core/Text';
import { useState } from 'react';
import { clientId, track } from '@/lib/client';
import { sendFeedback } from '@/shared/api/public/actions';
import type { FeedbackKind } from '@/shared/api/contracts/public';
import { Check, Flag, ThumbsUp } from '@/ui/icons/lucide';

/** "Did it work?" beside Copy: a quiet thumbs-up, and a labelled "Report expired" so a dead code is one obvious tap. A check replaces both once sent. */
export function FeedbackIcons({ giftcodeId, gameSlug, locale, labels }: { giftcodeId: string; gameSlug: string; locale: string; labels: { group: string; worked: string; failed: string; thanks: string } }) {
  const [sent, setSent] = useState(false);
  async function send(kind: FeedbackKind) {
    setSent(true);
    track({ type: 'feedback_submit', giftcodeId, gameSlug, locale });
    await sendFeedback({ giftcodeId, kind, locale, clientId: clientId() });
  }
  if (sent) return <Text type="supporting" role="status"><Check className="inline size-4" aria-hidden /> {labels.thanks}</Text>;
  return (
    <HStack gap={0.5} role="group" aria-label={labels.group}>
      <IconButton label={labels.worked} tooltip={labels.worked} variant="ghost" size="sm" icon={<ThumbsUp className="size-4" aria-hidden />} onClick={() => send('worked')} />
      <Button label={labels.failed} variant="ghost" size="sm" icon={<Flag className="size-4" aria-hidden />} onClick={() => send('expired')} />
    </HStack>
  );
}
