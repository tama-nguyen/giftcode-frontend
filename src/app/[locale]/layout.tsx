import '@/styles/globals.css';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ConsentBanner } from '@/features/site/consent-banner';
import { GoogleTags } from '@/features/site/google-tags';
import { SiteFooter } from '@/features/site/site-footer';
import { PublicSideNav } from '@/features/site/public-side-nav';
import { SiteHeader } from '@/features/site/site-header';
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

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));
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
  const [games, site] = await Promise.all([getAllGames(locale).catch(() => []), getSite(locale)]);
  const hubs = hubsFrom(games, locale);
  const groupLabels = { genre: m.genres, theme: m.navThemes, ecosystem: m.navEcosystems };
  const navGroups = hubGroups(hubs).map((g) => ({ key: g.key, label: groupLabels[g.key], more: g.more, items: g.hubs.map((h) => ({ href: `/${locale}/games/${h.slug}`, name: h.name })) }));
  const { gaId, adsId, gtmId } = site.tracking;
  const asksConsent = needsConsent(gaId, adsId, gtmId);
  return (
    <html lang={locale} className={fontVars} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: publicBootScript }} /></head>
      <body className="min-h-dvh bg-canvas text-fg antialiased">
        <AstryxProviders locale={locale}>
        <div className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only rounded-control bg-fg px-4 py-2 font-semibold text-canvas focus:not-sr-only focus:z-overlay focus:fixed focus:left-4 focus:top-3">{m.skip}</a>
        <SiteHeader locale={locale} m={m} siteName={site.siteName} logoUrl={site.logoUrl} animeHref={hubs.some((h) => h.slug === ANIME) ? `/${locale}/games/${ANIME}` : null} />
        {/* TapTap's frame: a left rail on desktop beside the page; the footer stays for phones and crawlers */}
        <div className="flex-1 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="max-lg:hidden">
            <span className="sticky top-16 block h-[calc(100dvh-4rem)]">
              <PublicSideNav asksConsent={asksConsent} locale={locale} otherLocale={LOCALES.find((l) => l !== locale)!} groups={navGroups}
                labels={{ home: m.home, games: m.games, latest: m.latest, trending: m.trending, browse: m.browse, viewAll: m.viewAll, language: m.language, appearance: m.appearance, about: m.about, contact: m.contact, privacy: m.privacy, terms: m.terms, siteName: site.siteName, cookieSettings: m.cookieSettings }} socials={socialLinks(site.socials, m)} />
            </span>
          </aside>
          <VStack gap={0} className="min-w-0">
            <main id="main" className="flex-1">{children}</main>
            <span className="lg:hidden"><SiteFooter locale={locale} m={m} hubs={hubs} site={site} needsConsent={asksConsent} /></span>
          </VStack>
        </div>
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
