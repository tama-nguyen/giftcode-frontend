import { Card } from '@astryxdesign/core/Card';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { GameIcon } from '@/features/site/game-icon';
import { Steps } from '@/features/site/steps';
import { PageHeader } from '@/features/site/section';
import { SubmitForm } from '@/features/site/submit-form';
import { getAllGames } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { isLocale, t } from '@/lib/i18n';
import { sitePageMeta } from '@/lib/seo';

// ?game picks the game; the game list under it stays cached by tag
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = t(locale);
  return { ...sitePageMeta(await getSite(locale), 'submit', locale, '/submit', m.submitTitle, m.submitHint), robots: { index: false, follow: true } };
}

const WAITING = 6;

/**
 * Sending a code (docs/FRONTEND.md 2b.1): the form on the left, and beside it what happens after,
 * what a good submission has, and the games that have no code yet (each picks itself in the form).
 */
export default async function Submit({ params, searchParams }: Props) {
  const { locale } = await params;
  const wanted = (await searchParams).game;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const [all, site] = await Promise.all([getAllGames(locale), getSite(locale)]);
  const page = site.pages.submit;
  const games = all.map((g) => ({ slug: g.slug, name: g.name, iconUrl: g.iconUrl, activeCodeCount: g.activeCodeCount })).sort((a, b) => a.name.localeCompare(b.name, locale));
  const waiting = all.filter((g) => g.activeCodeCount === 0).slice(0, WAITING);
  const panel = (id: string, title: string, body: ReactNode, padding: 2 | 4 = 4) => (
    <Card variant="muted" padding={padding}>
      <VStack as="section" aria-labelledby={id} gap={3}>
        <span className={padding === 2 ? 'block px-2 pt-2' : 'block'}><Text as="h2" id={id} size="lg" weight="bold">{title}</Text></span>
        {body}
      </VStack>
    </Card>
  );
  return (
    <div className="shell pb-20">
      <PageHeader title={page?.heading ?? m.submitTitle} subtitle={page?.intro ?? m.submitHint} />
      <div className="grid items-start gap-x-8 gap-y-6 pt-2 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card padding={6}><SubmitForm key={typeof wanted === 'string' ? wanted : ''} m={m} games={games} locale={locale} initialGame={games.find((g) => g.slug === wanted)?.slug} /></Card>
        <VStack as="aside" gap={4} className="min-w-0">
          {panel('review', m.reviewTitle, <Steps text={[m.reviewStep1, m.reviewStep2, m.reviewStep3].map((s, i) => `${i + 1}. ${s}`).join('\n')} />)}
          {panel('good', m.goodCodeTitle, <List listStyle="disc" density="compact">{[m.goodCode1, m.goodCode2, m.goodCode3].map((s) => <ListItem key={s} label={<Text wordBreak="break-word">{s}</Text>} />)}</List>)}
          {waiting.length > 0 && panel('waiting', m.needCodesTitle, (
            <VStack gap={1}>
              <span className="block px-2"><Text type="supporting">{m.needCodesSub}</Text></span>
              <List edge="flush" density="compact">
                {waiting.map((g) => (
                  <ListItem key={g.slug} href={`/${locale}/submit?game=${g.slug}`} startContent={<GameIcon game={g} px={36} />}
                    label={<Text weight="semibold" maxLines={1}>{g.name}</Text>} />
                ))}
              </List>
            </VStack>
          ), 2)}
        </VStack>
      </div>
    </div>
  );
}
