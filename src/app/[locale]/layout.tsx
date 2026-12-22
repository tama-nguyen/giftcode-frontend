import '@/styles/globals.css';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ConsentBanner } from '@/features/site/consent-banner';
import { GoogleTags } from '@/features/site/google-tags';
import { SiteFooter } from '@/features/site/site-footer';
import { SiteHeader } from '@/features/site/site-header';
import { getAllGames } from '@/shared/api/public/catalog';
import { bootScript } from '@/lib/boot-script';
import { env, needsConsent } from '@/lib/env';
import { fontVars } from '@/lib/fonts';
import { AstryxProviders } from '@/shared/providers/astryx-providers';
import { ANIME, hubsFrom } from '@/lib/hubs';
import { isLocale, LOCALES, t } from '@/lib/i18n';
import { pageMeta } from '@/lib/seo';

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));
export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#ffffff' }, { media: '(prefers-color-scheme: dark)', color: '#151824' }] };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = t(locale);
  return { ...pageMeta(locale, '', m.heroTitle, m.heroSub), metadataBase: new URL(env.siteUrl), title: { default: env.siteName, template: `%s | ${env.siteName}` } };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const hubs = hubsFrom(await getAllGames(locale).catch(() => []), locale);
  return (
    <html lang={locale} className={fontVars} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: bootScript }} /></head>
      <body className="min-h-dvh bg-canvas text-fg antialiased">
        <AstryxProviders locale={locale}>
        <div className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only rounded-control bg-fg px-4 py-2 font-semibold text-canvas focus:not-sr-only focus:z-overlay focus:fixed focus:left-4 focus:top-3">{m.skip}</a>
        <SiteHeader locale={locale} m={m} animeHref={hubs.some((h) => h.slug === ANIME) ? `/${locale}/games/${ANIME}` : null} />
        <main id="main" className="flex-1">{children}</main>
        <SiteFooter locale={locale} m={m} hubs={hubs} />
        {needsConsent && (
          <>
            <ConsentBanner privacyHref={`/${locale}/privacy`} labels={{ title: m.consentTitle, body: m.consentBody, accept: m.consentAccept, reject: m.consentReject, more: m.consentMore }} />
            <GoogleTags gaId={env.gaId} adsenseClient={env.adsenseClient} />
          </>
        )}
        </div>
        </AstryxProviders>
      </body>
    </html>
  );
}
