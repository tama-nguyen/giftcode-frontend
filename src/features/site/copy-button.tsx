'use client';

import { Button } from '@astryxdesign/core/Button';
import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/client';
import { Check, Copy } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';

async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* no permission or an old in-app browser: try the older way */ }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.className = 'fixed left-0 top-0 opacity-0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  area.remove();
  return ok;
}

export type CopyLabels = { copy: string; copied: string; failed: string };

/**
 * Astryx Button that copies a code. On success the label turns to "copied", the icon swaps with a
 * turn, a ring bursts from the button (globals.css .copy-burst) and `onCopied` runs (toast, mark).
 */
export function CopyButton({ text, labels, giftcodeId, gameSlug, locale, all = false, size = 'md', onCopied, className }: {
  text: string; labels: CopyLabels; giftcodeId?: string; gameSlug?: string; locale?: string; all?: boolean; size?: 'sm' | 'md' | 'lg'; onCopied?: () => void; className?: string;
}) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function onClick() {
    const ok = await copyText(text);
    setState(ok ? 'done' : 'failed');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), ok ? 2000 : 6000);
    if (ok) { track({ type: all ? 'code_copy_all' : 'code_copy', giftcodeId, gameSlug, locale }); onCopied?.(); }
  }
  const done = state === 'done';
  return (
    <>
      <span data-copied={done} className={cn('copy-burst inline-flex shrink-0 rounded-control', className)}>
        <Button
          label={done ? labels.copied : labels.copy}
          variant={all ? 'secondary' : 'primary'}
          size={size}
          onClick={onClick}
          icon={(
            <span className="relative grid size-4 place-items-center" aria-hidden>
              <Copy className={cn('absolute size-4 transition-[rotate,scale,opacity] duration-normal', done ? 'rotate-90 scale-50 opacity-0' : 'opacity-100')} />
              <Check className={cn('absolute size-4 transition-[rotate,scale,opacity] duration-normal', done ? 'opacity-100' : '-rotate-90 scale-50 opacity-0')} />
            </span>
          )}
        />
      </span>
      <span aria-live="polite" className={state === 'failed' ? 'basis-full pb-1 text-meta font-medium text-danger' : 'sr-only'}>{state === 'failed' ? labels.failed : done && !onCopied ? `${labels.copied}${all ? '' : ` ${text}`}` : ''}</span>
    </>
  );
}
