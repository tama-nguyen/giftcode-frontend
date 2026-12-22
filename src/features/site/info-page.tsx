import type { Metadata } from 'next';
import { Mail } from '@/ui/icons/lucide';
import { notFound } from 'next/navigation';
import { INFO_UPDATED, infoPage, type InfoSlug } from '@/content/info-pages';
import { env } from '@/lib/env';
import { formatDate } from '@/lib/format';
import { isLocale, t } from '@/lib/i18n';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from './section';

type Props = { params: Promise<{ locale: string }> };

export const infoMetadata = (slug: InfoSlug) => async ({ params }: Props): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const p = infoPage(slug, locale);
  return pageMeta(locale, `/${slug}`, p.title, p.intro);
};

/** Page component for one trust page. Operator name and email show only when the environment provides them. */
export const infoRoute = (slug: InfoSlug) => async function InfoRoute({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const p = infoPage(slug, locale);
  return (
    <article className="shell max-w-3xl pb-20">
      <PageHeader title={p.title} subtitle={p.intro} />
      {(env.operatorName || env.contactEmail) && (
        <address className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-card border border-border bg-surface p-5 text-base not-italic">
          {env.operatorName && <span className="font-bold">{env.operatorName}</span>}
          {env.contactEmail && <a href={`mailto:${env.contactEmail}`} className="inline-flex min-h-6 items-center gap-2 font-semibold text-fg-brand hover:underline"><Mail className="size-4" aria-hidden />{env.contactEmail}</a>}
        </address>
      )}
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
    </article>
  );
};
