'use client';

import Script from 'next/script';
import { useConsent } from '@/lib/consent';
import type { SiteTracking } from '@/shared/api/public/site';

/**
 * GA4, Google Ads, Tag Manager and AdSense, and nothing before the visitor says yes: the script tags do not exist until then.
 * Consent Mode v2 is still declared (default denied, then granted) so Google's tags read the right state.
 */
export function GoogleTags({ tracking, adsenseClient }: { tracking: SiteTracking; adsenseClient: string }) {
  if (useConsent() !== 'granted') return null;
  const { gaId, adsId, adsLabel, gtmId } = tracking;
  const all = (v: 'granted' | 'denied') => JSON.stringify({ ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
  const configs = [gaId, adsId].filter(Boolean);
  const init = [
    'window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};',
    `gtag('consent','default',${all('denied')});gtag('consent','update',${all('granted')});`,
    configs.length ? `gtag('js',new Date());${configs.map((id) => `gtag('config',${JSON.stringify(id)});`).join('')}` : '',
    adsId && adsLabel ? `window.redeemConversion=${JSON.stringify(`${adsId}/${adsLabel}`)};` : '',
    gtmId ? "dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});" : '',
  ].join('');
  return (
    <>
      <Script id="consent-mode" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: init }} />
      {configs[0] && <Script id="gtag" src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(configs[0])}`} strategy="afterInteractive" />}
      {gtmId && <Script id="gtm" src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`} strategy="afterInteractive" />}
      {adsenseClient && <Script id="adsense" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClient)}`} strategy="afterInteractive" crossOrigin="anonymous" />}
    </>
  );
}
