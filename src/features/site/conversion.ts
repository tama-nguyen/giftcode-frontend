/** Google Ads conversion for a redeem click. `GoogleTags` sets the target only after consent and only when both ids exist. */
export function trackRedeemConversion() {
  try {
    if (window.redeemConversion) window.gtag?.('event', 'conversion', { send_to: window.redeemConversion });
  } catch { /* analytics must never break the page */ }
}

declare global {
  interface Window { redeemConversion?: string }
}
