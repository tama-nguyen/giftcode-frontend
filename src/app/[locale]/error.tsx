'use client';

import { Button } from '@astryxdesign/core/Button';
import { usePathname } from 'next/navigation';
import { DEFAULT_LOCALE, isLocale, t } from '@/lib/i18n';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const first = usePathname().split('/')[1] ?? '';
  const m = t(isLocale(first) ? first : DEFAULT_LOCALE);
  return (
    <div className="shell flex flex-col items-center py-24 text-center">
      <h1 className="text-title font-bold tracking-tight sm:text-display">{m.errorTitle}</h1>
      <p className="mt-2 text-base text-fg-muted">{m.errorSub}</p>
      <div className="mt-7"><Button label={m.retry} variant="primary" size="lg" onClick={reset} /></div>
    </div>
  );
}
