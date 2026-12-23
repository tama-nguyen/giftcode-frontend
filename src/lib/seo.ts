import type { Metadata } from 'next';
import type { PublicGameDetail } from '@/shared/api/contracts/public';
import { DEFAULT_LOCALE, fill, LOCALES, t, type Locale, type Messages } from './i18n';
import { env } from './env';
import { monthYear } from './format';
import type { PageKey, SiteContent } from '@/shared/api/public/site';
import { ecosystemName, platformName } from './taxonomy';

export const url = (locale: Locale, path = '') => `${env.siteUrl}/${locale}${path}`;
export const DEFAULT_OG_IMAGE = `${env.siteUrl}/og.png`;
/** RSS 2.0 feed of the latest codes in one language. */
export const feedUrl = (locale: Locale) => url(locale, '/latest/feed.xml');

/** Canonical + hreflang for a path that exists in the given locales. x-default is the default locale. */
export function alternates(locale: Locale, path: string, available: readonly Locale[] = LOCALES): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of available) languages[l] = url(l, path);
  if (available.includes(DEFAULT_LOCALE)) languages['x-default'] = url(DEFAULT_LOCALE, path);
  return { canonical: url(locale, path), languages };
}

/** Title, description, canonical, hreflang and social cards for an ordinary page. */
export function pageMeta(locale: Locale, path: string, title: string, description: string, opts: { feed?: boolean; siteName?: string; image?: string | null } = {}): Metadata {
  const alt = alternates(locale, path);
  const siteName = opts.siteName ?? env.siteName;
  // an uploaded image is a relative /media path, and its size is not known
  const image = opts.image ? { url: opts.image.startsWith('/') ? `${env.siteUrl}${opts.image}` : opts.image } : { url: DEFAULT_OG_IMAGE, width: 1200, height: 630 };
  return {
    title, description, alternates: opts.feed ? { ...alt, types: { 'application/rss+xml': [{ url: feedUrl(locale), title: fill(t(locale).feedTitle, { site: siteName }) }] } } : alt,
    openGraph: { title, description, url: url(locale, path), siteName, locale: locale === 'vi' ? 'vi_VN' : 'en_US', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}

/** `pageMeta` with the owner's title, description and share image for that page; the given text is the fallback. */
export function sitePageMeta(site: SiteContent, key: PageKey, locale: Locale, path: string, title: string, description: string, opts: { feed?: boolean } = {}): Metadata {
  const page = site.pages[key];
  return pageMeta(locale, path, page?.title ?? title, page?.description ?? description, { ...opts, siteName: site.siteName, image: page?.ogImageUrl ?? site.ogImageUrl });
}

/** JSON-LD is serialised with < escaped so content from the database can never close the script tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export const breadcrumbLd = (items: { name: string; item: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, ...x })),
});

/**
 * The newest real change on a game page: its content, or a code being published. A re-check
 * (lastVerifiedAt) changes nothing a reader sees, so it never moves the date.
 */
export function gameModified(g: Pick<PublicGameDetail, 'contentUpdatedAt' | 'codes'>): string {
  const dates = [g.contentUpdatedAt, ...g.codes.live.map((c) => c.publishedAt)].filter((d): d is string => !!d);
  return dates.reduce((a, b) => (Date.parse(b) > Date.parse(a) ? b : a));
}

/**
 * The title of a game page. The owner's title is kept as typed, except that `{month}` becomes the month of
 * the page's last real change; without an owner title the built-in one is used.
 */
export function gamePageTitle(g: Pick<PublicGameDetail, 'seoTitle' | 'name' | 'contentUpdatedAt' | 'codes'>, locale: Locale, m: Messages): string {
  const month = monthYear(gameModified(g), locale);
  return g.seoTitle ? fill(g.seoTitle, { month }) : fill(m.gameTitle, { name: g.name, date: month });
}

/** Structured data for a game page. Unknown fields are left out, never filled with guesses. */
export function gameLd(g: PublicGameDetail, locale: Locale, m: Messages) {
  const page = url(locale, `/games/${g.slug}/codes`);
  const modified = gameModified(g);
  const org = (name: string | null) => (name ? { '@type': 'Organization', name } : undefined);
  return [
    breadcrumbLd([{ name: m.home, item: url(locale) }, { name: m.games, item: url(locale, '/games') }, { name: g.name, item: page }]),
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': page, url: page, name: `${g.name} ${m.codes}`, inLanguage: locale, dateModified: modified, about: { '@type': 'VideoGame', name: g.name } },
    {
      '@context': 'https://schema.org', '@type': 'VideoGame', name: g.name, url: page, inLanguage: locale, image: g.coverUrl ?? g.iconUrl ?? undefined,
      alternateName: g.altNames.length ? g.altNames : undefined, description: g.description || undefined, sameAs: g.officialUrl ?? undefined,
      author: org(g.developer), publisher: org(g.publisher), datePublished: g.releaseDate ?? undefined,
      gamePlatform: g.platforms.length ? g.platforms.map(platformName) : undefined, genre: g.categories?.length ? g.categories.map((c) => c.name) : undefined,
      isPartOf: g.ecosystem === 'roblox' ? { '@type': 'CreativeWork', name: ecosystemName(g.ecosystem, locale) } : undefined,
    },
    { '@context': 'https://schema.org', '@type': 'ItemList', name: `${g.name} ${m.codes}`, numberOfItems: g.codes.live.length, itemListElement: g.codes.live.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.code })) },
    ...(g.faq.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] : []),
  ];
}

/** ItemList for a list of codes from many games: each entry names the code and its game and points to the game page. */
export function latestLd(items: { gameSlug: string; gameName: string; code: string; publishedAt?: string | null }[], locale: Locale, name: string) {
  return {
    '@context': 'https://schema.org', '@type': 'ItemList', name, url: url(locale, '/latest'), numberOfItems: items.length,
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.code} · ${c.gameName}`, url: url(locale, `/games/${c.gameSlug}/codes`) })),
  };
}
