import type { Metadata } from 'next';
import { Divider } from '@astryxdesign/core/Divider';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { Mail } from '@/ui/icons/lucide';
import { notFound } from 'next/navigation';
import { INFO_UPDATED, infoBody, infoPage, type InfoSlug } from '@/content/info-pages';
import { formatDate } from '@/lib/format';
import { isLocale, t } from '@/lib/i18n';
import { sitePageMeta } from '@/lib/seo';
import { getSite } from '@/shared/api/public/site';
import { RichText } from '@/ui/rich-text';
import { PageHeader } from './section';

type Props = { params: Promise<{ locale: string }> };

export const infoMetadata = (slug: InfoSlug) => async ({ params }: Props): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const site = await getSite(locale);
  const p = infoPage(slug, locale, site);
  return sitePageMeta(site, slug, locale, `/${slug}`, p.title, site.pages[slug]?.intro ?? p.intro);
};

/**
 * Page component for one trust page. The owner's heading, intro and body replace the built-in text when
 * saved (markup: shared/rich-text/parse.ts). Operator and email show only when set.
 */
export const infoRoute = (slug: InfoSlug) => async function InfoRoute({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const site = await getSite(locale);
  const p = infoPage(slug, locale, site);
  const page = site.pages[slug];
  const updated = page?.body && page.updatedAt ? page.updatedAt : INFO_UPDATED;
  return (
    <article className="shell max-w-3xl pb-20">
      <PageHeader title={page?.heading ?? p.title} subtitle={page?.intro ?? p.intro} />
      {(site.operatorName || site.contactEmail) && (
        <address className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-card border border-border bg-surface p-5 text-base not-italic">
          {site.operatorName && <span className="font-bold">{site.operatorName}</span>}
          {site.contactEmail && <a href={`mailto:${site.contactEmail}`} className="inline-flex min-h-6 items-center gap-2 font-semibold text-fg-brand hover:underline"><Mail className="size-4" aria-hidden />{site.contactEmail}</a>}
        </address>
      )}
      <VStack gap={5} hAlign="stretch">
        <RichText text={infoBody(slug, locale, site, page?.body)} locale={locale} />
        <Divider />
        <Text type="supporting" color="secondary">{`${m.updatedOn}: ${formatDate(updated, locale)}`}</Text>
      </VStack>
    </article>
  );
};
