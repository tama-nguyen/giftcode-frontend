'use client';

import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { Selector } from '@astryxdesign/core/Selector';
import { Switch } from '@astryxdesign/core/Switch';
import { useEffect, useState } from 'react';
import type { GameItem } from '@/shared/api/contracts/admin';
import { CODE_STATUSES } from '@/shared/api/types';
import { useAdminI18n } from '../i18n';
import { CODE_STATUS } from '../labels';
import { FilterBar } from '../shared/collection';
import { GameSelect } from '../shared/game-select';
import type { Filters } from './url-state';

const SORTS = [{ value: 'newest', label: 'Mới nhất' }, { value: 'expiring', label: 'Sắp hết hạn' }, { value: 'review', label: 'Cần xem lại trước' }] as const;

/** The codes filter row (shared FilterBar): search, game, status, the "needs review" switch and sort. The search applies 300 ms after typing stops. */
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
    <FilterBar label="Lọc code" search={{ value: q, onChange: setQ, placeholder: 'Tìm theo code hoặc tên game' }}>
      <GameSelect games={games} value={value.gameId} onChange={(gameId) => set({ gameId })} anyLabel={m.common.allGames} isLabelHidden width={200} />
      <Selector
        label={m.common.status}
        isLabelHidden
        width={168}
        options={[{ value: 'all', label: m.common.allStatuses }, ...CODE_STATUSES.map((s) => ({ value: s, label: CODE_STATUS[s].text }))]}
        value={value.status}
        onChange={(status) => set({ status: status as Filters['status'] })}
      />
      <Switch label="Cần xem lại" value={value.review} onChange={(review) => set({ review })} />
      <DropdownMenu
        alignment="end"
        button={{ label: `Sắp xếp: ${sortLabel}`, variant: 'ghost' }}
        items={SORTS.map((s) => ({ label: s.label, onClick: () => set({ sort: s.value }) }))}
      />
    </FilterBar>
  );
}
