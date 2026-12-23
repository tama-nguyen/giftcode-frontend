import type { SourceRow } from '@/shared/api/admin/sources';

/**
 * "Genshin Impact · hoyo-codes": a source's name alone repeats when one feed serves several games,
 * so the dashboard leads with the game(s) it feeds.
 */
export function sourceLabel(s: Pick<SourceRow, 'name' | 'games'>): string {
  const fed = s.games.map((g) => g.name);
  if (!fed.length) return s.name;
  const head = fed.length > 2 ? `${fed[0]} +${fed.length - 1}` : fed.join(', ');
  return `${head} · ${s.name}`;
}
