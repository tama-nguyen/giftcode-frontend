/** An address the owner typed, as a link of the page being read: a path of this site gets the reader's language. */
export function siteHref(href: string, locale: string): { href: string; external: boolean } {
  if (!href.startsWith('/')) return { href, external: href.startsWith('https://') };
  if (/^\/(vi|en|media)(\/|$|\?|#)/.test(href)) return { href, external: false };
  return { href: href === '/' ? `/${locale}` : `/${locale}${href}`, external: false };
}
