/** Google Consent Mode v2: which visitors start denied, the script that declares it, and the update when they choose. */
export type ConsentChoice = 'granted' | 'denied';

/** Where Google cookies stay off until the visitor accepts: EU 27, the other EEA states (IS, LI, NO), GB and CH. ISO 3166-1 alpha-2. */
export const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO',
  'GB', 'CH',
];

const state = (v: ConsentChoice) => ({ ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });

export interface TagIds { gaId: string; adsId: string; adsLabel: string; gtmId: string }

/**
 * Must run before gtag.js, GTM and AdSense. Google applies the region of the visitor itself, so the site needs no geo lookup.
 * The stored choice is read from <html data-consent>, which the boot script in <head> has already set.
 */
export function consentInitScript({ gaId, adsId, adsLabel, gtmId }: TagIds): string {
  const json = JSON.stringify;
  const configs = [gaId, adsId].filter(Boolean);
  return [
    'window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};',
    `gtag('consent','default',${json({ ...state('denied'), region: CONSENT_REGIONS, wait_for_update: 500 })});`,
    `gtag('consent','default',${json(state('granted'))});`,
    "var c=document.documentElement.dataset.consent;",
    `if(c==='granted')gtag('consent','update',${json(state('granted'))});`,
    // AdSense has no built-in consent check, so a refusal is also told to it directly
    `if(c==='denied'){gtag('consent','update',${json(state('denied'))});(window.adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1}`,
    configs.length ? `gtag('js',new Date());${configs.map((id) => `gtag('config',${json(id)});`).join('')}` : '',
    adsId && adsLabel ? `window.redeemConversion=${json(`${adsId}/${adsLabel}`)};` : '',
    gtmId ? "dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});" : '',
  ].join('');
}

/** The visitor just chose: tell the tags that are already on the page. */
export function updateConsent(choice: ConsentChoice) {
  try {
    window.gtag?.('consent', 'update', state(choice));
    const ads: unknown[] & { requestNonPersonalizedAds?: number } = (window.adsbygoogle ??= []);
    ads.requestNonPersonalizedAds = choice === 'denied' ? 1 : 0;
  } catch { /* Google's tags must never break the page */ }
}
