'use client';

import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { Selector } from '@astryxdesign/core/Selector';
import { HStack, StackItem } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useEffect, useState } from 'react';
import { CODE_STATUSES, type GameItem } from '@/shared/api/contracts/admin';
import { Search } from '@/ui/icons/lucide';
import { useAdminI18n } from '../i18n';
import { CODE_STATUS } from '../labels';
import { GameSelect } from '../shared/game-select';

const ALL = 'all';
const SORTS = [{ value: 'newest', label: 'Mới nhất' }, { value: 'expiring', label: 'Sắp hết hạn' }, { value: 'review', label: 'Cần xem lại trước' }] as const;
export type Filters = { q: string; gameId: string; status: string; sort: string; review: boolean };
export const EMPTY_FILTERS: Filters = { q: '', gameId: '', status: ALL, sort: 'newest', review: false };

/** The API query for the filters, without limit and offset. */
export const filterQuery = (f: Filters) => new URLSearchParams({
  sort: f.sort, ...(f.q && { q: f.q }), ...(f.status !== ALL && { status: f.status }), ...(f.gameId && { gameId: f.gameId }), ...(f.review && { needsReview: 'true' }),
}).toString();

/**
 * One row of filters, no boxed panel: the search grows, game and status stay compact, "needs review"
 * is a switch and sort is a small menu at the end. The search applies 300 ms after typing stops.
 */
export function CodeFilters({ games, value, onChange }: { games: GameItem[]; value: Filters; onChange: (f: Filters) => void }) {
  const { m } = useAdminI18n();
  const [q, setQ] = useState(value.q);
  // a new ?q= from the top bar replaces what was typed
  const [seen, setSeen] = useState(value.q);
  if (seen !== value.q) { setSeen(value.q); setQ(value.q); }
  useEffect(() => {
    const term = q.trim();
    if (term === value.q) return;
    const id = setTimeout(() => onChange({ ...value, q: term }), 300);
    return () => clearTimeout(id);
  }, [q, value, onChange]);
  const set = (patch: Partial<Filters>) => onChange({ ...value, ...patch });
  const sortLabel = SORTS.find((s) => s.value === value.sort)?.label ?? SORTS[0].label;
  return (
    <HStack as="search" aria-label="Lọc code" wrap="wrap" gap={2} vAlign="center">
      <StackItem size="fill">
        <TextInput label="Tìm kiếm" isLabelHidden type="search" value={q} onChange={setQ} placeholder="Tìm theo code hoặc tên game" startIcon={Search} />
      </StackItem>
      <GameSelect games={games} value={value.gameId} onChange={(gameId) => set({ gameId })} anyLabel={m.common.allGames} isLabelHidden width={200} />
      <Selector
        label={m.common.status}
        isLabelHidden
        width={168}
        options={[{ value: ALL, label: m.common.allStatuses }, ...CODE_STATUSES.map((s) => ({ value: s, label: CODE_STATUS[s].text }))]}
        value={value.status}
        onChange={(status) => set({ status })}
      />
      <Switch label="Cần xem lại" value={value.review} onChange={(review) => set({ review })} />
      <DropdownMenu
        alignment="end"
        button={{ label: `Sắp xếp: ${sortLabel}`, variant: 'ghost' }}
        items={SORTS.map((s) => ({ label: s.label, onClick: () => set({ sort: s.value }) }))}
      />
    </HStack>
  );
}
