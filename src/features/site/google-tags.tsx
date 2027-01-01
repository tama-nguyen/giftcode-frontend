import Script from 'next/script';
import { consentInitScript } from '@/lib/consent-mode';
import type { SiteTracking } from '@/shared/api/public/site';

/**
 * GA4, Google Ads, Tag Manager and AdSense for every visitor, under Consent Mode v2 (see lib/consent-mode).
 * `beforeInteractive` puts the consent defaults ahead of hydration; the tags themselves load `afterInteractive`, so always later.
 */
export function GoogleTags({ tracking, adsenseClient }: { tracking: SiteTracking; adsenseClient: string }) {
  const { gaId, adsId, gtmId } = tracking;
  const tagId = gaId || adsId;
  return (
    <>
      {/* the rule knows only the pages router: this component is rendered by the [locale] root layout, where the App Router allows it */}
      {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document */}
      <Script id="consent-mode" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: consentInitScript(tracking) }} />
      {tagId && <Script id="gtag" src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tagId)}`} strategy="afterInteractive" />}
      {gtmId && <Script id="gtm" src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`} strategy="afterInteractive" />}
      {adsenseClient && <Script id="adsense" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClient)}`} strategy="afterInteractive" crossOrigin="anonymous" />}
    </>
  );
}
