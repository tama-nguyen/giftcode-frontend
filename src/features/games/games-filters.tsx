'use client';

import { BottomSheet } from '@astryxdesign/core/BottomSheet';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { fill, type Messages } from '@/lib/i18n';
import { Search, SlidersHorizontal } from '@/ui/icons/lucide';
import { gamesQueryString, type GameSort, type GamesQuery } from './model/catalog';

type Option = { value: string; label: string };
const ANY = 'any';

/**
 * Search leads; the narrowing controls sit on the result line under it. Everything is in the URL.
 * On a phone the selectors move into a bottom sheet behind one "Bộ lọc" button.
 */
export function GamesFilters({ query, platforms, categories, fixed, total, base, m }: { query: GamesQuery; platforms: Option[]; categories: Option[]; fixed?: 'platform' | 'category'; total: number; base: string; m: Messages }) {
  const router = useRouter();
  const path = usePathname();
  const [pending, startTransition] = useTransition();
  const [sheet, setSheet] = useState(false);
  const go = (patch: Partial<GamesQuery>) => startTransition(() => router.push(`${path}${gamesQueryString({ ...query, page: 1, ...patch })}`, { scroll: false }));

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
  const any = (label: string, opts: Option[]) => [{ value: ANY, label }, ...opts];
  const filters = (
    <>
      {fixed !== 'platform' && platforms.length > 1 && <Selector label={m.platform} isLabelHidden={!sheet} size="sm" value={query.platform || ANY} options={any(m.platform, platforms)} onChange={(v) => go({ platform: v === ANY ? '' : v })} />}
      {fixed !== 'category' && categories.length > 1 && <Selector label={m.filterCategory} isLabelHidden={!sheet} size="sm" value={query.category || ANY} options={any(m.filterCategory, categories)} onChange={(v) => go({ category: v === ANY ? '' : v })} hasSearch={categories.length > 8} />}
    </>
  );
  const sort = <Selector label={m.sortBy} isLabelHidden size="sm" value={query.sort} options={sorts} onChange={(v) => go({ sort: v as GameSort })} />;
  const active = [query.platform && fixed !== 'platform', query.category && fixed !== 'category'].filter(Boolean).length;
  const filtered = !!(query.q || active || query.sort !== 'popular');

  return (
    <VStack gap={3} role="search" aria-label={m.filters} aria-busy={pending}>
      <TextInput type="search" label={m.gamesSearch} isLabelHidden placeholder={m.gamesSearch} value={text} onChange={setText} startIcon={<Search className="size-4" aria-hidden />} htmlName="q" autoComplete="off" size="lg" />
      <HStack gap={2} align="center" justify="between" wrap="wrap">
        <HStack gap={2} align="center">
          <Text weight="semibold" hasTabularNumbers role="status">{fill(m.gamesShown, { n: total })}</Text>
          {filtered && <Button label={m.clearFilters} href={base} variant="ghost" size="sm" />}
        </HStack>
        <HStack gap={2} align="center">
          <span className="hidden gap-2 md:flex [&>*]:w-44">{filters}</span>
          <span className="md:hidden"><Button label={active ? `${m.filters} (${active})` : m.filters} variant="secondary" size="sm" icon={<SlidersHorizontal className="size-4" aria-hidden />} onClick={() => setSheet(true)} /></span>
          <span className="w-40">{sort}</span>
        </HStack>
      </HStack>
      <BottomSheet label={m.filters} isOpen={sheet} onOpenChange={setSheet} padding={4}>
        <VStack gap={4}>
          {filters}
          <Button label={`${m.showResults} (${total})`} variant="primary" width="100%" onClick={() => setSheet(false)} />
        </VStack>
      </BottomSheet>
    </VStack>
  );
}
