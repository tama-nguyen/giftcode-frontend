'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { useEffect, useState } from 'react';
import { Clock } from '@/ui/icons/lucide';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Time left on a code that ends within two days, as a warning badge that counts down every second
 * (docs/FRONTEND.md 2b.1). The server's static text ("Hết hạn sau 19 giờ") is rendered first, so
 * the HTML and the first client render agree; the ticking starts after hydration.
 */
export function ExpiryCountdown({ expiresAt, initial, template }: { expiresAt: string; initial: string; template: string }) {
  const [text, setText] = useState(initial);
  useEffect(() => {
    const end = Date.parse(expiresAt);
    const tick = () => {
      const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      setText(template.replace('{when}', `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt, template]);
  return <Badge variant="warning" icon={<Clock className="size-3.5" aria-hidden />} label={<span className="tabular-nums" suppressHydrationWarning>{text}</span>} />;
}
