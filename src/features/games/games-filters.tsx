'use client';

import { BottomSheet } from '@astryxdesign/core/BottomSheet';
import { Button } from '@astryxdesign/core/Button';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import type { Messages } from '@/lib/i18n';
import { Search, SlidersHorizontal } from '@/ui/icons/lucide';
import { gamesQueryString, type GameSort, type GamesQuery } from './model/catalog';

type Option = { value: string; label: string };
const ANY = 'any';

/**
 * Search, platform, type and sort for the games list, all kept in the URL. On a phone the three
 * selectors move into a bottom sheet behind one "Bộ lọc" button, so the grid starts high.
 */
export function GamesFilters({ query, platforms, categories, fixed, total, m }: { query: GamesQuery; platforms: Option[]; categories: Option[]; fixed?: 'platform' | 'category'; total: number; m: Messages }) {
  const router = useRouter();
  const path = usePathname();
  const [pending, startTransition] = useTransition();
  const [sheet, setSheet] = useState(false);
  const go = (patch: Partial<GamesQuery>, replace = false) => startTransition(() => {
    const url = `${path}${gamesQueryString({ ...query, page: 1, ...patch })}`;
    if (replace) router.replace(url, { scroll: false }); else router.push(url, { scroll: false });
  });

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
      startTransition(() => router.replace(`${path}${gamesQueryString({ ...query, q: next, page: 1 })}`, { scroll: false }));
    }, 350);
    return () => clearTimeout(id);
  }, [text, query, path, router]);

  const sorts: Option[] = [{ value: 'popular', label: m.sortPopular }, { value: 'updated', label: m.sortUpdated }, { value: 'alpha', label: m.sortAlpha }];
  const any = (opts: Option[]) => [{ value: ANY, label: m.all }, ...opts];
  const selectors = (
    <>
      {fixed !== 'platform' && platforms.length > 1 && <Selector label={m.platform} value={query.platform || ANY} options={any(platforms)} onChange={(v) => go({ platform: v === ANY ? '' : v })} hasSearch={platforms.length > 8} />}
      {fixed !== 'category' && categories.length > 1 && <Selector label={m.filterCategory} value={query.category || ANY} options={any(categories)} onChange={(v) => go({ category: v === ANY ? '' : v })} hasSearch={categories.length > 8} />}
      <Selector label={m.sortBy} value={query.sort} options={sorts} onChange={(v) => go({ sort: v as GameSort })} />
    </>
  );
  const active = [query.platform && fixed !== 'platform', query.category && fixed !== 'category', query.sort !== 'popular'].filter(Boolean).length;

  return (
    <div role="search" aria-label={m.filters} aria-busy={pending} className="rounded-card border border-border bg-surface p-3 sm:p-4">
      <div className="flex items-end gap-2 sm:gap-3">
        <div className="min-w-0 flex-1">
          <TextInput type="search" label={m.gamesSearch} isLabelHidden placeholder={m.gamesSearch} value={text} onChange={setText} startIcon={<Search className="size-4" aria-hidden />} htmlName="q" autoComplete="off" />
        </div>
        <div className="hidden items-end gap-3 md:flex [&>*]:w-44">{selectors}</div>
        <div className="md:hidden">
          <Button label={active ? `${m.filters} (${active})` : m.filters} variant="secondary" icon={<SlidersHorizontal className="size-4" aria-hidden />} onClick={() => setSheet(true)} />
        </div>
      </div>
      <BottomSheet label={m.filters} isOpen={sheet} onOpenChange={setSheet} padding={4}>
        <div className="space-y-4 pb-2">
          {selectors}
          <Button label={`${m.showResults} (${total})`} variant="primary" width="100%" onClick={() => setSheet(false)} />
        </div>
      </BottomSheet>
    </div>
  );
}
