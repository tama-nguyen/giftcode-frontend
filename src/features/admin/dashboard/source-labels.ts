'use client';

import { useMemo } from 'react';
import type { SourceItem, SourceList } from '@/shared/api/contracts/admin';
import { useAdmin } from '../hooks';
import { gameName, useGames } from '../shared/game-select';

/**
 * "Genshin Impact · hoyo-codes": a source's name alone repeats when one feed serves several games,
 * so the dashboard leads with the game(s) it feeds. Built from /sources (game_ids) and /games.
 */
export function useSourceLabels() {
  const { data } = useAdmin<SourceList>('/sources');
  const { games } = useGames();
  return useMemo(() => {
    const names = new Map(games.map((g) => [g.id, gameName(g)]));
    const label = (s: Pick<SourceItem, 'name' | 'game_ids'>) => {
      const fed = s.game_ids.map((id) => names.get(id)).filter((n): n is string => !!n);
      if (!fed.length) return s.name;
      const head = fed.length > 2 ? `${fed[0]} +${fed.length - 1}` : fed.join(', ');
      return `${head} · ${s.name}`;
    };
    const byId = new Map((data?.items ?? []).map((s) => [s.id, s]));
    return {
      sources: data,
      label,
      /** For rows that only carry a source id and name (sync runs). */
      labelFor: (id: string, name: string) => { const s = byId.get(id); return s ? label(s) : name; },
    };
  }, [data, games]);
}
