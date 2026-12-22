'use client';

import { Selector } from '@astryxdesign/core/Selector';
import { useEffect, useMemo } from 'react';
import type { GameItem, Page } from '@/shared/api/contracts/admin';
import { useAdmin } from '../hooks';

export const gameName = (g: Pick<GameItem, 'name_en' | 'slug'>) => g.name_en ?? g.slug;
/** The Selector needs a non-empty value for "any game". */
export const ANY = 'any';

/** Every game (the API allows 200 per call), sorted by name. */
export function useGames() {
  const { data, error, loading, reload } = useAdmin<Page<GameItem>>('/games?limit=200&offset=0');
  const games = useMemo(() => [...(data?.items ?? [])].sort((a, b) => gameName(a).localeCompare(gameName(b))), [data]);
  return { games, total: data?.total ?? 0, error, loading, reload };
}

/**
 * A searchable game picker. `anyLabel` adds an "any game" first option (value ''); without it the
 * first game is picked as soon as the list arrives.
 */
export function GameSelect({ games, value, onChange, anyLabel, label = 'Game', isLabelHidden, width }: { games: GameItem[]; value: string; onChange: (id: string) => void; anyLabel?: string; label?: string; isLabelHidden?: boolean; width?: number | string }) {
  const first = games[0]?.id;
  useEffect(() => { if (!anyLabel && !value && first) onChange(first); }, [anyLabel, value, first, onChange]);
  const options = useMemo(() => [...(anyLabel ? [{ value: ANY, label: anyLabel }] : []), ...games.map((g) => ({ value: g.id, label: gameName(g) }))], [games, anyLabel]);
  return (
    <Selector
      label={label}
      isLabelHidden={isLabelHidden}
      options={options}
      value={value || (anyLabel ? ANY : undefined)}
      onChange={(v) => onChange(v === ANY ? '' : v)}
      hasSearch={games.length > 8}
      placeholder={anyLabel ?? label}
      width={width}
    />
  );
}
