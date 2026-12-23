'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { Pagination } from '@astryxdesign/core/Pagination';
import { Selector } from '@astryxdesign/core/Selector';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { listAdminGames, type GameSort } from '@/shared/api/admin/games';
import type { GameStatus } from '@/shared/api/contracts/admin';
import { Gamepad2, Plus } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAdminQuery } from '../hooks';
import { useAdminI18n } from '../i18n';
import { GAME_STATUS, num } from '../labels';
import { Collection, FilterBar } from '../shared/collection';
import { LoadError, TableSkeleton } from '../shared/states';
import { ECOSYSTEMS, VN_LICENSES } from './game-options';
import { GamesTable } from './games-table';

const LIMIT = 25;
const ALL = 'all';
const SORTS: { value: GameSort; label: string }[] = [{ value: 'slug', label: 'Xếp theo slug' }, { value: '-contentUpdatedAt', label: 'Cập nhật gần nhất' }];

/** Every game in the shared Collection frame: filter row, table, count and pager. Filters, sort and page live in the URL. */
export function GamesPage() {
  const { m } = useAdminI18n();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const term = params.get('q') ?? '';
  const status = (Object.keys(GAME_STATUS) as GameStatus[]).find((s) => s === params.get('status')) ?? ALL;
  const ecosystem = params.get('ecosystem') ?? ALL;
  const vnLicense = VN_LICENSES.find((l) => l.value === params.get('vnLicense'))?.value ?? ALL;
  const contentIncomplete = params.get('content') === 'incomplete';
  const sort: GameSort = params.get('sort') === '-contentUpdatedAt' ? '-contentUpdatedAt' : 'slug';
  const page = Math.max(1, Math.trunc(Number(params.get('page'))) || 1);

  /** Writes the changed params; anything but a page change starts again from page 1. */
  const setUrl = useCallback((changes: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    if (!('page' in changes)) next.delete('page');
    for (const [key, value] of Object.entries(changes)) if (value) next.set(key, value); else next.delete(key);
    router.replace(next.size ? `${pathname}?${next.toString()}` : pathname, { scroll: false });
  }, [params, pathname, router]);

  const [q, setQ] = useState(term);
  const [seenTerm, setSeenTerm] = useState(term);
  // a link or the back button changed the URL: the box follows it
  if (seenTerm !== term) { setSeenTerm(term); if (q.trim() !== term) setQ(term); }
  // the search applies 300 ms after typing stops, like every other list
  useEffect(() => {
    if (q.trim() === term) return;
    const id = setTimeout(() => setUrl({ q: q.trim() }), 300);
    return () => clearTimeout(id);
  }, [q, term, setUrl]);

  const query = { page, pageSize: LIMIT, sort, ...(term && { q: term }), ...(status !== ALL && { status }), ...(ecosystem !== ALL && { ecosystem }), ...(vnLicense !== ALL && { vnLicense }), ...(contentIncomplete && { contentIncomplete }) };
  const { data, error, loading, reload } = useAdminQuery(['games', query], () => listAdminGames(query));
  const filtered = !!term || status !== ALL || ecosystem !== ALL || vnLicense !== ALL || contentIncomplete;
  const add = <Button label="Thêm game" href="/admin/games/new" variant="primary" icon={<Icon icon={Plus} />} />;
  return (
    <>
      <PageHeader title="Game" description="Mọi game trên web, số code còn hạn và lần cập nhật gần nhất để biết game nào cần chăm." actions={add} />
      <Collection
        label="Danh sách game"
        toolbar={
          <FilterBar label="Lọc game" search={{ value: q, onChange: setQ, placeholder: 'Tìm theo tên, tên khác hoặc slug' }}>
            <Selector label="Hệ sinh thái" isLabelHidden width={200} options={[{ value: ALL, label: 'Mọi hệ sinh thái' }, ...ECOSYSTEMS]} value={ecosystem} onChange={(v) => setUrl({ ecosystem: v === ALL ? '' : v })} />
            <Selector label={m.common.status} isLabelHidden width={168} options={[{ value: ALL, label: m.common.allStatuses }, ...(Object.keys(GAME_STATUS) as GameStatus[]).map((s) => ({ value: s, label: GAME_STATUS[s].text }))]} value={status} onChange={(v) => setUrl({ status: v === ALL ? '' : v })} />
            <Selector label="Phát hành tại Việt Nam" isLabelHidden width={190} options={[{ value: ALL, label: 'Mọi giấy phép' }, ...VN_LICENSES]} value={vnLicense} onChange={(v) => setUrl({ vnLicense: v === ALL ? '' : v })} />
            <Selector label="Bài viết" isLabelHidden width={170} options={[{ value: ALL, label: 'Mọi bài viết' }, { value: 'incomplete', label: 'Chưa viết đủ' }]} value={contentIncomplete ? 'incomplete' : ALL} onChange={(v) => setUrl({ content: v === ALL ? '' : v })} />
            <Selector label="Sắp xếp" isLabelHidden width={200} options={SORTS} value={sort} onChange={(v) => setUrl({ sort: v === 'slug' ? '' : v })} />
          </FilterBar>
        }
        footer={data && data.total > 0 && <>
          <Text type="supporting" color="secondary" hasTabularNumbers>{num(Math.min((page - 1) * LIMIT + 1, data.total))}–{num(Math.min(page * LIMIT, data.total))} {m.common.of} {num(data.total)} game</Text>
          {data.total > LIMIT && <Pagination page={page} pageSize={LIMIT} totalItems={data.total} onChange={(p) => setUrl({ page: p === 1 ? '' : String(p) })} size="sm" />}
        </>}
      >
        {error ? <VStack padding={4}><LoadError text={error} onRetry={reload} /></VStack> : loading && !data ? <TableSkeleton /> : data?.items.length ? (
          <GamesTable items={data.items} onChanged={reload} />
        ) : <VStack paddingBlock={10}><EmptyState icon={<Gamepad2 />} title="Không có game nào" description={filtered ? 'Thử bỏ bớt bộ lọc.' : 'Thêm game đầu tiên, hoặc chạy lệnh nhập danh mục.'} actions={!filtered ? add : undefined} /></VStack>}
      </Collection>
    </>
  );
}
