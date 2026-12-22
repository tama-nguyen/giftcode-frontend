import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/features/site/section';
import { SubmitForm } from '@/features/site/submit-form';
import { getAllGames } from '@/shared/api/public/catalog';
import { isLocale, t } from '@/lib/i18n';

// pages built without an API come out empty, so they refresh quickly; tag revalidation makes real updates instant
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: t(locale).submitTitle, robots: { index: false, follow: true } };
}

export default async function Submit({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const games = (await getAllGames(locale)).map((g) => ({ slug: g.slug, name: g.name })).sort((a, b) => a.name.localeCompare(b.name, locale));
  return (
    <div className="shell max-w-xl pb-20">
      <PageHeader title={m.submitTitle} subtitle={m.submitHint} />
      <div className="rounded-card border border-border bg-surface p-5 shadow-raised sm:p-7"><SubmitForm m={m} games={games} /></div>
    </div>
  );
}
