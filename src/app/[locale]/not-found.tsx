'use client';

import { usePathname } from 'next/navigation';
import { NotFoundView } from '@/features/site/not-found-view';
import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n';

/** not-found files get no params, so the language is read from the address. */
export default function NotFound() {
  const first = usePathname().split('/')[1] ?? '';
  return <NotFoundView locale={isLocale(first) ? first : DEFAULT_LOCALE} />;
}
