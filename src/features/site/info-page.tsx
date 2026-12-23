import type { Metadata } from 'next';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { Mail } from '@/ui/icons/lucide';
import { notFound } from 'next/navigation';
import { INFO_UPDATED, infoPage, type InfoSlug } from '@/content/info-pages';
import { formatDate } from '@/lib/format';
import { isLocale, t } from '@/lib/i18n';
import { pageMeta, sitePageMeta } from '@/lib/seo';
import { getSite, type SiteContent } from '@/shared/api/public/site';
import { PageHeader } from './section';

type Props = { params: Promise<{ locale: string }> };

/** The owner's own text for a page. The disclaimer is not one of the pages admin can edit. */
const override = (site: SiteContent, slug: InfoSlug) => (slug === 'disclaimer' ? undefined : site.pages[slug]);

export const infoMetadata = (slug: InfoSlug) => async ({ params }: Props): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const site = await getSite(locale);
  const p = infoPage(slug, locale, site);
  return slug === 'disclaimer'
    ? pageMeta(locale, `/${slug}`, p.title, p.intro, { siteName: site.siteName, image: site.ogImageUrl })
    : sitePageMeta(site, slug, locale, `/${slug}`, p.title, override(site, slug)?.intro ?? p.intro);
};

/**
 * Page component for one trust page. The owner's heading, intro and body replace the built-in text when
 * saved; the body is plain text, one paragraph per blank-line block. Operator and email show only when set.
 */
export const infoRoute = (slug: InfoSlug) => async function InfoRoute({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const site = await getSite(locale);
  const p = infoPage(slug, locale, site);
  const page = override(site, slug);
  const paragraphs = page?.body?.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  return (
    <article className="shell max-w-3xl pb-20">
      <PageHeader title={page?.heading ?? p.title} subtitle={page?.intro ?? p.intro} />
      {(site.operatorName || site.contactEmail) && (
        <address className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-card border border-border bg-surface p-5 text-base not-italic">
          {site.operatorName && <span className="font-bold">{site.operatorName}</span>}
          {site.contactEmail && <a href={`mailto:${site.contactEmail}`} className="inline-flex min-h-6 items-center gap-2 font-semibold text-fg-brand hover:underline"><Mail className="size-4" aria-hidden />{site.contactEmail}</a>}
        </address>
      )}
      {paragraphs ? (
        <VStack gap={4}>
          {paragraphs.map((x, i) => <span key={i} className="block whitespace-pre-line"><Text as="p" color="secondary">{x}</Text></span>)}
        </VStack>
      ) : (
        <>
          <div className="space-y-9">
            {p.sections.map((s) => (
              <section key={s.title}>
                <h2 className="text-section font-semibold tracking-tight">{s.title}</h2>
                {s.body.map((b) => <p key={b} className="mt-2 text-base leading-relaxed text-fg-muted">{b}</p>)}
                {s.list && <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-fg-muted marker:text-fg-subtle">{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
              </section>
            ))}
          </div>
          <p className="mt-10 border-t border-border pt-5 text-small text-fg-muted">{m.updatedOn}: {formatDate(INFO_UPDATED, locale)}</p>
        </>
      )}
    </article>
  );
};
