import '@/styles/globals.css';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ConsentBanner } from '@/features/site/consent-banner';
import { GoogleTags } from '@/features/site/google-tags';
import { PageViewBeacon } from '@/features/site/page-view-beacon';
import { SiteFooter } from '@/features/site/site-footer';
import { PublicSideNav } from '@/features/site/public-side-nav';
import { SiteHeader } from '@/features/site/site-header';
import { footerColumns, mobileLinks, sidebarEntries, sidebarRuns, smallPrint } from '@/features/site/navigation';
import { socialLinks } from '@/features/site/social-links';
import { VStack } from '@astryxdesign/core/VStack';
import { getAllGames } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { publicBootScript } from '@/lib/boot-script';
import { env, needsConsent } from '@/lib/env';
import { fontVars } from '@/lib/fonts';
import { AstryxProviders } from '@/shared/providers/astryx-providers';
import { ANIME, hubGroups, hubsFrom } from '@/lib/hubs';
import { isLocale, LOCALES, t } from '@/lib/i18n';
import { sitePageMeta } from '@/lib/seo';

// Nothing is prerendered at build: the build has no API, and a page built empty was served after every deploy
// until its first revalidation (docs/plans/19). Each locale renders on its first request, then ISR keeps it.
export const generateStaticParams = () => [];
export const viewport: Viewport = { themeColor: '#151824' };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = t(locale);
  const site = await getSite(locale);
  return { ...sitePageMeta(site, 'home', locale, '', m.heroTitle, m.heroSub), metadataBase: new URL(env.siteUrl), title: { default: site.siteName, template: `%s | ${site.siteName}` } };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const [games, site] = await Promise.all([getAllGames(locale), getSite(locale)]);
  const hubs = hubsFrom(games, locale);
  const groupLabels = { genre: m.genres, theme: m.navThemes, ecosystem: m.navEcosystems };
  const nav = site.navigation;
  const menu = sidebarEntries(nav, locale, m);
  const hubLink = (h: { slug: string; name: string }) => ({ href: `/${locale}/games/${h.slug}`, name: h.name });
  const anime = hubs.some((h) => h.slug === ANIME) ? { key: null, href: `/${locale}/games/${ANIME}`, label: m.animeTitle, external: false } : null;
  const ownGroupName = (key: string) => menu.find((e) => e.kind === 'group' && e.key === key)?.label;
  const navGroups = hubGroups(hubs).map((g) => ({ key: g.key, label: ownGroupName(g.key) ?? groupLabels[g.key], more: g.more, items: g.hubs.map(hubLink) }));
  const { gaId, adsId, gtmId } = site.tracking;
  const asksConsent = needsConsent(gaId, adsId, gtmId);
  return (
    <html lang={locale} className={fontVars} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: publicBootScript }} /></head>
      <body className="min-h-dvh bg-canvas text-fg antialiased">
        <AstryxProviders locale={locale}>
        <div className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only rounded-control bg-fg px-4 py-2 font-semibold text-canvas focus:not-sr-only focus:z-overlay focus:fixed focus:left-4 focus:top-3">{m.skip}</a>
        <SiteHeader locale={locale} m={m} siteName={site.siteName} logoUrl={site.logoUrl} links={mobileLinks(menu, anime)} />
        {/* TapTap's frame: a left rail on desktop beside the page; the footer stays for phones and crawlers */}
        <div className="flex-1 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="max-lg:hidden">
            <span className="sticky top-16 block h-[calc(100dvh-4rem)]">
              <PublicSideNav asksConsent={asksConsent} locale={locale} otherLocale={LOCALES.find((l) => l !== locale)!} runs={sidebarRuns(menu)} groups={navGroups} small={smallPrint(nav, locale, m)}
                labels={{ menu: m.menu, browse: m.browse, viewAll: m.viewAll, language: m.language, appearance: m.appearance, dashboard: m.dashboard, siteName: site.siteName, cookieSettings: m.cookieSettings }} socials={socialLinks(site.socials, m)} />
            </span>
          </aside>
          <VStack gap={0} className="min-w-0">
            <main id="main" className="flex-1">{children}</main>
            <span className="lg:hidden"><SiteFooter locale={locale} m={m} columns={footerColumns(nav, hubs.slice(0, 5).map(hubLink), locale, m)} site={site} needsConsent={asksConsent} /></span>
          </VStack>
        </div>
        {/* first-party and cookieless, so it runs whether or not the site asks for consent */}
        <PageViewBeacon locale={locale} />
        {asksConsent && (
          <>
            <ConsentBanner privacyHref={`/${locale}/privacy`} labels={{ title: m.consentTitle, body: m.consentBody, accept: m.consentAccept, reject: m.consentReject, more: m.consentMore }} />
            <GoogleTags tracking={site.tracking} adsenseClient={env.adsenseClient} />
          </>
        )}
        </div>
        </AstryxProviders>
      </body>
    </html>
  );
}
