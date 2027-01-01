/** Behaviour events for GA4. Consent Mode decides what Google may store, so nothing is gated here. */
function send(name: string, params: Record<string, string | undefined>) {
  try { window.gtag?.('event', name, params); } catch { /* analytics must never break the page */ }
}

export const gaCopyCode = (gameSlug: string | undefined, code: string) => send('copy_code', { game_slug: gameSlug, code });
export const gaRedeemClick = (gameSlug: string | undefined) => send('redeem_click', { game_slug: gameSlug });
export const gaReportExpired = (gameSlug: string) => send('report_expired', { game_slug: gameSlug });
/** GA4's recommended event name and parameter. */
export const gaSearch = (term: string) => send('search', { search_term: term });
