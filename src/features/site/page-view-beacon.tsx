'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { sendPageView } from '@/shared/api/public/actions';

/**
 * Counts each page shown, the first load and every client-side navigation, without a cookie: the server keeps
 * the country and a hash of the address that changes daily. Query strings stay out (searches are their own event).
 */
export function PageViewBeacon({ locale }: { locale: string }) {
  const path = usePathname();
  useEffect(() => { sendPageView({ path, locale }); }, [path, locale]);
  return null;
}
