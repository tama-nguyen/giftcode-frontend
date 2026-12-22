'use client';

import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import type { GameItem } from '@/shared/api/contracts/admin';
import { Search } from '@/ui/icons/lucide';
import { gameName } from '../shared/game-select';

/** Pick the games a source feeds. A filter box keeps a list of a hundred games usable. */
export function SourceGamesField({ games, value, onChange, disabled }: { games: GameItem[]; value: string[]; onChange: (ids: string[]) => void; disabled?: boolean }) {
  const [q, setQ] = useState('');
  const shown = games.filter((g) => !q || gameName(g).toLowerCase().includes(q.toLowerCase()) || g.slug.includes(q.toLowerCase()));
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <fieldset disabled={disabled} className="rounded-control border border-border disabled:opacity-60">
      <legend className="ml-3 px-1 text-small font-semibold">Game nhận code ({value.length})</legend>
      <div className="p-3 pt-1"><TextInput label="Lọc game" isLabelHidden type="search" size="sm" startIcon={Search} placeholder="Lọc game" value={q} onChange={setQ} /></div>
      <div className="grid max-h-48 gap-1.5 overflow-y-auto px-3 pb-3 sm:grid-cols-2">
        {shown.map((g) => <CheckboxInput key={g.id} label={gameName(g)} value={value.includes(g.id)} onChange={() => toggle(g.id)} isDisabled={disabled} />)}
        {!shown.length && <p className="py-2 text-body text-fg-muted">Không có game nào khớp.</p>}
      </div>
    </fieldset>
  );
}
