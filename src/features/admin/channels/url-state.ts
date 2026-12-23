import { CHANNEL_PLATFORMS, type BoardFilter, type BoardSort, type ChannelPlatform } from '@/shared/api/admin/channels';

/** ?q=&platform=&eco=&alert=1&sort=&page= */
export const EMPTY_BOARD: BoardFilter = { q: '', platform: '', ecosystem: '', hasOpenAlert: false, sort: 'alert', page: 1 };
const SORTS: readonly BoardSort[] = ['alert', 'name', 'popularity'];

export function readBoard(p: URLSearchParams): BoardFilter {
  const platform = p.get('platform') ?? '';
  const sort = p.get('sort') ?? '';
  const eco = p.get('eco') ?? '';
  return {
    q: (p.get('q') ?? '').slice(0, 80),
    platform: (CHANNEL_PLATFORMS as readonly string[]).includes(platform) ? (platform as ChannelPlatform) : '',
    ecosystem: /^[a-z]{2,20}$/.test(eco) ? eco : '',
    hasOpenAlert: p.get('alert') === '1',
    sort: (SORTS as readonly string[]).includes(sort) ? (sort as BoardSort) : 'alert',
    page: Math.max(1, Math.trunc(Number(p.get('page'))) || 1),
  };
}

export function boardSearch(f: BoardFilter): string {
  const s = new URLSearchParams({
    ...(f.q && { q: f.q }), ...(f.platform && { platform: f.platform }), ...(f.ecosystem && { eco: f.ecosystem }),
    ...(f.hasOpenAlert && { alert: '1' }), ...(f.sort !== 'alert' && { sort: f.sort }), ...(f.page > 1 && { page: String(f.page) }),
  }).toString();
  return s ? `?${s}` : '';
}
