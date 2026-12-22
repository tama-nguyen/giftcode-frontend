'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { Pagination } from '@astryxdesign/core/Pagination';
import { Selector } from '@astryxdesign/core/Selector';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useEffect, useState } from 'react';
import type { GameItem, GameStatus, Page } from '@/shared/api/contracts/admin';
import { Gamepad2, Plus } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { GAME_STATUS, num } from '../labels';
import { Collection, FilterBar } from '../shared/collection';
import { LoadError, TableSkeleton } from '../shared/states';
import { ECOSYSTEMS } from './game-options';
import { GamesTable } from './games-table';

const LIMIT = 25;
const ALL = 'all';

/** Every game in the shared Collection frame: filter row, table, count and pager. */
export function GamesPage() {
  const { m } = useAdminI18n();
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [status, setStatus] = useState(ALL);
  const [ecosystem, setEcosystem] = useState(ALL);
  const [offset, setOffset] = useState(0);
  // the search applies 300 ms after typing stops, like every other list
  useEffect(() => { const id = setTimeout(() => setTerm(q.trim()), 300); return () => clearTimeout(id); }, [q]);
  const filters = new URLSearchParams({ ...(term && { q: term }), ...(status !== ALL && { status }), ...(ecosystem !== ALL && { ecosystem }) }).toString();
  const { data, error, loading, reload } = useAdmin<Page<GameItem>>(`/games?limit=${LIMIT}&offset=${offset}${filters ? `&${filters}` : ''}`);
  const [seenFilters, setSeenFilters] = useState(filters);
  if (seenFilters !== filters) { setSeenFilters(filters); setOffset(0); }
  const add = <Button label="Thêm game" href="/admin/games/new" variant="primary" icon={<Icon icon={Plus} />} />;
  return (
    <>
      <PageHeader title="Game" description="Mọi game trên web, số code còn hạn và lần cập nhật gần nhất để biết game nào cần chăm." actions={add} />
      <Collection
        label="Danh sách game"
        toolbar={
          <FilterBar label="Lọc game" search={{ value: q, onChange: setQ, placeholder: 'Tìm theo tên, tên khác hoặc slug' }}>
            <Selector label="Hệ sinh thái" isLabelHidden width={200} options={[{ value: ALL, label: 'Mọi hệ sinh thái' }, ...ECOSYSTEMS]} value={ecosystem} onChange={setEcosystem} />
            <Selector label={m.common.status} isLabelHidden width={168} options={[{ value: ALL, label: m.common.allStatuses }, ...(Object.keys(GAME_STATUS) as GameStatus[]).map((s) => ({ value: s, label: GAME_STATUS[s].text }))]} value={status} onChange={setStatus} />
          </FilterBar>
        }
        footer={data && data.total > 0 && <>
          <Text type="supporting" color="secondary" hasTabularNumbers>{num(offset + 1)}–{num(Math.min(offset + LIMIT, data.total))} {m.common.of} {num(data.total)} game</Text>
          {data.total > LIMIT && <Pagination page={offset / LIMIT + 1} pageSize={LIMIT} totalItems={data.total} onChange={(p) => setOffset((p - 1) * LIMIT)} size="sm" />}
        </>}
      >
        {error ? <VStack padding={4}><LoadError text={error} onRetry={reload} /></VStack> : loading && !data ? <TableSkeleton /> : data?.items.length ? (
          <GamesTable items={data.items} onChanged={reload} />
        ) : <VStack paddingBlock={10}><EmptyState icon={<Gamepad2 />} title="Không có game nào" description={filters ? 'Thử bỏ bớt bộ lọc.' : 'Thêm game đầu tiên, hoặc chạy lệnh nhập danh mục.'} actions={!filters ? add : undefined} /></VStack>}
      </Collection>
    </>
  );
}
