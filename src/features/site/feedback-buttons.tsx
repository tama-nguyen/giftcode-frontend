'use client';

import { Button } from '@astryxdesign/core/Button';
import { useState } from 'react';
import { clientId, track } from '@/lib/client';
import { sendFeedback } from '@/shared/api/public/actions';
import type { FeedbackKind } from '@/shared/api/contracts/public';
import { ThumbsDown, ThumbsUp } from '@/ui/icons/lucide';

export function FeedbackButtons({ giftcodeId, gameSlug, locale, labels }: { giftcodeId: string; gameSlug: string; locale: string; labels: { group: string; worked: string; failed: string; thanks: string } }) {
  const [sent, setSent] = useState(false);
  async function send(kind: FeedbackKind) {
    setSent(true);
    track({ type: 'feedback_submit', giftcodeId, gameSlug, locale });
    await sendFeedback({ giftcodeId, kind, locale, clientId: clientId() });
  }
  if (sent) return <p role="status" className="py-1.5 text-small font-semibold text-success">{labels.thanks}</p>;
  return (
    <div role="group" aria-label={labels.group} className="flex flex-wrap gap-1">
      <Button label={labels.worked} size="sm" variant="ghost" icon={<ThumbsUp className="size-4" aria-hidden />} onClick={() => send('worked')} />
      <Button label={labels.failed} size="sm" variant="ghost" icon={<ThumbsDown className="size-4" aria-hidden />} onClick={() => send('expired')} />
    </div>
  );
}
