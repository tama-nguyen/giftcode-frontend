'use client';

import Script from 'next/script';
import { useConsent } from '@/lib/consent';

/**
 * GA4 and AdSense, and nothing before the visitor says yes: the two script tags do not exist until then.
 * Consent Mode v2 is still declared (default denied, then granted) so Google's tags read the right state.
 */
export function GoogleTags({ gaId, adsenseClient }: { gaId: string; adsenseClient: string }) {
  if (useConsent() !== 'granted') return null;
  const all = (v: 'granted' | 'denied') => JSON.stringify({ ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
  const init = `window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};gtag('consent','default',${all('denied')});gtag('consent','update',${all('granted')});${gaId ? `gtag('js',new Date());gtag('config',${JSON.stringify(gaId)});` : ''}`;
  return (
    <>
      <Script id="consent-mode" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: init }} />
      {gaId && <Script id="ga4" src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" />}
      {adsenseClient && <Script id="adsense" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClient)}`} strategy="afterInteractive" crossOrigin="anonymous" />}
    </>
  );
}
