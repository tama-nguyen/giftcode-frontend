/**
 * NEXT_PUBLIC_* values are read at build time (Next inlines them), so changing one needs a rebuild of the web app.
 * Every optional value turns its feature off when empty: no banner, no script, no contact line.
 */
export const env = {
  apiUrl: process.env.API_URL ?? 'http://localhost:4020',
  internalToken: process.env.INTERNAL_API_TOKEN ?? '',
  revalidateSecret: process.env.REVALIDATE_SECRET ?? '',
  siteUrl: (process.env.PUBLIC_WEB_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  siteName: process.env.NEXT_PUBLIC_SITE_NAME || 'GiftCode Hub',
  gaId: process.env.NEXT_PUBLIC_GA_ID ?? '',
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? '',
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
  operatorName: process.env.NEXT_PUBLIC_OPERATOR_NAME ?? '',
};

/** Something on this site needs the visitor's permission: only then is there a cookie banner. Ids can come from the env or from admin. */
export const needsConsent = (...ids: string[]) => Boolean(env.gaId || env.adsenseClient || ids.some(Boolean));
