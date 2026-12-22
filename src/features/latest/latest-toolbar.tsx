'use client';

import { Selector } from '@astryxdesign/core/Selector';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { usePathname, useRouter } from 'next/navigation';
import { useTransition } from 'react';
import type { Messages } from '@/lib/i18n';
import { latestQueryString, type LatestQuery, type LatestStatus } from './model/query';

/**
 * Status tabs, game and order for the latest list. Everything lives in the URL; a change goes back
 * to page 1. The tabs are links, so they work before the page hydrates.
 */
export function LatestToolbar({ query, games, m }: { query: LatestQuery; games: { slug: string; name: string }[]; m: Messages }) {
  const router = useRouter();
  const path = usePathname();
  const [pending, startTransition] = useTransition();
  const href = (patch: Partial<LatestQuery>) => `${path}${latestQueryString({ ...query, ...patch, page: 1 })}#list`;
  const go = (patch: Partial<LatestQuery>) => startTransition(() => router.push(href(patch), { scroll: false }));
  const tabs: { value: LatestStatus; label: string }[] = [{ value: 'live', label: m.tabLive }, { value: 'expired', label: m.tabExpired }, { value: 'all', label: m.tabAll }];
  return (
    <div role="search" aria-label={m.latestFilter} aria-busy={pending} className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <TabList value={query.status} onChange={() => undefined} aria-label={m.codeStatusTabs} overflow="auto" className="min-w-0">
        {tabs.map((t) => <Tab key={t.value} value={t.value} label={t.label} href={href({ status: t.value })} />)}
      </TabList>
      <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:flex sm:w-auto">
        <div className="min-w-0 sm:w-52">
          <Selector label={m.latestFilter} isLabelHidden size="sm" value={query.game || 'all'} onChange={(v) => go({ game: v === 'all' ? '' : v })}
            options={[{ value: 'all', label: m.allGames }, ...games.map((g) => ({ value: g.slug, label: g.name }))]} />
        </div>
        <div className="min-w-0 sm:w-40">
          <Selector label={m.sortBy} isLabelHidden size="sm" value={query.sort} onChange={(v) => go({ sort: v === 'expiring' ? 'expiring' : 'newest' })}
            options={[{ value: 'newest', label: m.sortNewest }, { value: 'expiring', label: m.sortExpiring }]} />
        </div>
      </div>
    </div>
  );
}
