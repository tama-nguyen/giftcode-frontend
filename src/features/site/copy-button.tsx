'use client';

import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/client';
import { gaCopyCode } from '@/lib/ga-events';
import { Check, Copy, ExternalLink } from '@/ui/icons/lucide';
import { countCopy } from './copy-count';
import { redeemClick } from './redeem-click';

async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* no permission or an old in-app browser: try the older way */ }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  area.remove();
  return ok;
}

export type CopyLabels = { copy: string; copied: string; failed: string; copiedToast?: string; openRedeem?: string };

/**
 * Copies a code. The label turns to "copied" for two seconds and an Astryx toast confirms it, with
 * a link to the official redeem page when the game has one. A failed copy says how to copy by hand.
 */
export function CopyButton({ text, labels, giftcodeId, gameSlug, locale, all = false, size = 'md', redeemUrl, onCopied }: {
  text: string; labels: CopyLabels; giftcodeId?: string; gameSlug?: string; locale?: string; all?: boolean; size?: 'sm' | 'md' | 'lg'; redeemUrl?: string | null; onCopied?: () => void; className?: string;
}) {
  const showToast = useToast();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function onClick() {
    const ok = await copyText(text);
    if (!ok) {
      showToast({ body: labels.failed, type: 'error', uniqueID: 'code-copy' });
      return;
    }
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 2000);
    track({ type: all ? 'code_copy_all' : 'code_copy', giftcodeId, gameSlug, locale });
    if (!all) gaCopyCode(gameSlug, text);
    showToast({
      body: labels.copiedToast ? labels.copiedToast.replace('{code}', text) : `${labels.copied} ${text}`,
      uniqueID: 'code-copy',
      autoHideDuration: 6000,
      endContent: redeemUrl && labels.openRedeem
        ? <Button label={labels.openRedeem} href={redeemUrl} target="_blank" rel="noopener nofollow" size="sm" variant="secondary" onClick={() => redeemClick({ gameSlug, giftcodeId, locale })} endContent={<ExternalLink className="size-3.5" aria-hidden />} />
        : undefined,
    });
    countCopy();
    onCopied?.();
  }
  return (
    <Button
      label={done ? labels.copied : labels.copy}
      variant={all ? 'secondary' : 'primary'}
      size={size}
      onClick={onClick}
      icon={done ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
    />
  );
}
