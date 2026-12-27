'use client';

import { usePathname } from 'next/navigation';
import { rememberLocale } from '@/lib/locale-choice';
import type { Locale } from '@/shared/api/contracts/locale';

/**
 * Same page in the other language. A plain link: <html lang> and the theme class are set again by a full load.
 * The choice is remembered, so "/" opens in it next time instead of the language guessed from the country.
 */
export function LangSwitch({ to, label, className }: { to: Locale; label: string; className?: string }) {
  const path = usePathname();
  const rest = path.split('/').slice(2).join('/');
  return (
    <a href={`/${to}${rest ? `/${rest}` : ''}`} hrefLang={to} title={label} onClick={() => rememberLocale(to)} className={className}>
      {to.toUpperCase()}
    </a>
  );
}
