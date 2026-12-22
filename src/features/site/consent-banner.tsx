'use client';

import { Button } from '@astryxdesign/core/Button';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { onReopenConsent, setConsent, useConsent, type ConsentChoice } from '@/lib/consent';

type Labels = { title: string; body: string; accept: string; reject: string; more: string };

/** Asks once. Both answers are the same size, same weight and one tap away; the page stays usable behind it. */
export function ConsentBanner({ labels, privacyHref }: { labels: Labels; privacyHref: string }) {
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => onReopenConsent(() => { setReopened(true); requestAnimationFrame(() => ref.current?.focus()); }), []);
  if (consent !== null && !reopened) return null;
  if (consent === undefined) return null;
  const choose = (c: ConsentChoice) => { setReopened(false); setConsent(c); };
  return (
    <section ref={ref} tabIndex={-1} aria-label={labels.title} className="fixed inset-x-3 bottom-3 z-overlay animate-rise rounded-card border border-border bg-surface p-4 shadow-float outline-none sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[26rem] sm:p-5">
      <h2 className="text-base font-semibold">{labels.title}</h2>
      <p className="mt-1 text-small leading-relaxed text-fg-muted">{labels.body} <Link href={privacyHref} className="font-medium text-fg-brand underline underline-offset-2">{labels.more}</Link></p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button label={labels.reject} width="100%" onClick={() => choose('denied')} />
        <Button label={labels.accept} width="100%" onClick={() => choose('granted')} />
      </div>
    </section>
  );
}
