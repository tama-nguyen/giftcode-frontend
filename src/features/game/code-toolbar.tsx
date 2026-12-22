'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { Selector } from '@astryxdesign/core/Selector';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { TextInput } from '@astryxdesign/core/TextInput';
import { ToggleButton } from '@astryxdesign/core/ToggleButton';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import type { Messages } from '@/lib/i18n';
import type { RewardCategory } from '@/shared/api/contracts/public';
import { Search } from '@/ui/icons/lucide';
import { codeQueryString, type CodeQuery, type CodeStatusTab } from './model/query';
import { CATEGORY_STYLE, categoryLabel } from './reward-chip';

/**
 * Sticky bar over the code list. Every control writes the URL: status tabs and chips push a history
 * entry (so Back undoes them), the search box replaces it after a pause in typing.
 */
export function CodeToolbar({ query, counts, categories, m }: { query: CodeQuery; counts: Record<CodeStatusTab, number | null>; categories: RewardCategory[]; m: Messages }) {
  const router = useRouter();
  const path = usePathname();
  const [pending, startTransition] = useTransition();
  const href = (patch: Partial<CodeQuery>) => `${path}${codeQueryString({ ...query, page: 1, ...patch })}`;
  const go = (patch: Partial<CodeQuery>) => startTransition(() => router.push(href(patch), { scroll: false }));

  // the box follows the URL when it changes from outside (Back, a reset link), not while typing
  const [text, setText] = useState(query.q);
  const [sent, setSent] = useState(query.q);
  const [seenQ, setSeenQ] = useState(query.q);
  if (seenQ !== query.q) {
    setSeenQ(query.q);
    if (query.q !== sent) setText(query.q);
  }
  useEffect(() => {
    const next = text.trim();
    if (next === query.q) return;
    const id = setTimeout(() => {
      setSent(next);
      startTransition(() => router.replace(`${path}${codeQueryString({ ...query, q: next, page: 1 })}`, { scroll: false }));
    }, 350);
    return () => clearTimeout(id);
  }, [text, query, path, router]);

  const tabs: { value: CodeStatusTab; label: string }[] = [{ value: 'live', label: m.tabLive }, { value: 'expired', label: m.tabExpired }, { value: 'all', label: m.tabAll }];
  return (
    <div role="search" aria-label={m.codesToolbar} aria-busy={pending} className="sticky top-14 z-sticky -mx-4 border-b border-border bg-canvas/95 px-4 pb-2 pt-1 backdrop-blur-md sm:mx-0 sm:rounded-card sm:border sm:px-3 sm:pt-2">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <TabList value={query.status} onChange={() => undefined} aria-label={m.codeStatusTabs} overflow="auto" className="min-w-0">
          {tabs.map((t) => (
            <Tab key={t.value} value={t.value} label={t.label} href={href({ status: t.value, cat: null })}
              endContent={counts[t.value] !== null ? <Badge variant={t.value === 'live' ? 'success' : 'neutral'} label={String(counts[t.value])} /> : undefined} />
          ))}
        </TabList>
        <div className="flex w-full min-w-0 items-center gap-2 pb-1 sm:w-auto">
          <div className="min-w-0 flex-1 sm:w-64">
            <TextInput type="search" label={m.searchCodes} isLabelHidden placeholder={m.searchCodesShort} value={text} onChange={setText} size="sm" startIcon={<Search className="size-4" aria-hidden />} htmlName="q" autoComplete="off" />
          </div>
          <div className="w-36 shrink-0">
            <Selector label={m.sortBy} isLabelHidden size="sm" value={query.sort} onChange={(v) => go({ sort: v === 'expiring' ? 'expiring' : 'newest' })}
              options={[{ value: 'newest', label: m.sortNewest }, { value: 'expiring', label: m.sortExpiring }]} />
          </div>
        </div>
      </div>
      {categories.length > 0 && (
        <div role="group" aria-label={m.rewardFilter} className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 pt-1.5">
          <ToggleButton size="sm" label={m.anyReward} isPressed={!query.cat} onPressedChange={() => go({ cat: null })} />
          {categories.map((c) => {
            const I = CATEGORY_STYLE[c].icon;
            return <ToggleButton key={c} size="sm" label={categoryLabel(c, m)} icon={<I className="size-4" aria-hidden />} isPressed={query.cat === c} onPressedChange={(on) => go({ cat: on ? c : null })} />;
          })}
        </div>
      )}
    </div>
  );
}
