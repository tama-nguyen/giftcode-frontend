'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useConsent } from '@/lib/consent';

/**
 * One AdSense unit. `adsbygoogle.push({})` fills the first empty <ins> in the page, so the <ins> only exists when this
 * box is really visible (a desktop-only box on a phone never creates one) and each <ins> gets exactly one push.
 * The pathname key gives a client-side navigation a fresh unit instead of reusing a filled one.
 */
export function AdsenseUnit(props: { client: string; slot: string; height: number }) {
  const path = usePathname();
  return <Unit key={path} {...props} />;
}

function Unit({ client, slot, height }: { client: string; slot: string; height: number }) {
  const box = useRef<HTMLDivElement>(null);
  const pushed = useRef(false);
  const [visible, setVisible] = useState(false);
  const allowed = useConsent() === 'granted';

  useEffect(() => {
    const el = box.current;
    if (!allowed || !el) return;
    const seen = new ResizeObserver(() => { if (el.offsetWidth > 0) { setVisible(true); seen.disconnect(); } });
    seen.observe(el);
    return () => seen.disconnect();
  }, [allowed]);

  useEffect(() => {
    if (!visible || pushed.current) return;
    pushed.current = true;
    try { (window.adsbygoogle ??= []).push({}); } catch { /* an ad blocker or an unfilled unit must never break the page */ }
  }, [visible]);

  return (
    <div ref={box} style={{ minHeight: height }}>
      {visible && <ins className="adsbygoogle block w-full" style={{ minHeight: height }} data-ad-client={client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />}
    </div>
  );
}
