'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Pagination } from '@astryxdesign/core/Pagination';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState, type FormEvent } from 'react';
import type { GameItem, GameStatus, Page } from '@/shared/api/contracts/admin';
import { Gamepad2, Plus, Search } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { GAME_STATUS, num } from '../labels';
import { Collection } from '../shared/collection';
import { LoadError, TableSkeleton } from '../shared/states';
import { ECOSYSTEMS } from './game-options';
import { GamesTable } from './games-table';

const LIMIT = 25;
const ALL = 'all';

export function GamesPage() {
  const { m } = useAdminI18n();
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [status, setStatus] = useState(ALL);
  const [ecosystem, setEcosystem] = useState(ALL);
  const [offset, setOffset] = useState(0);
  const filters = new URLSearchParams({ ...(term && { q: term }), ...(status !== ALL && { status }), ...(ecosystem !== ALL && { ecosystem }) }).toString();
  const { data, error, loading, reload } = useAdmin<Page<GameItem>>(`/games?limit=${LIMIT}&offset=${offset}${filters ? `&${filters}` : ''}`);
  const [seenFilters, setSeenFilters] = useState(filters);
  if (seenFilters !== filters) { setSeenFilters(filters); setOffset(0); }
  const search = (e: FormEvent) => { e.preventDefault(); setTerm(q.trim()); };
  const add = <Button label="Thêm game" href="/admin/games/new" variant="primary" icon={<Plus className="size-4" aria-hidden />} />;
  return (
    <>
      <PageHeader title="Game" description="Mọi game trên web, số code còn hạn và lần cập nhật gần nhất để biết game nào cần chăm." actions={add} />
      <Collection
        label="Danh sách game"
        toolbar={
          <form onSubmit={search} role="search" className="flex w-full flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1"><TextInput label="Tìm game" type="search" size="sm" startIcon={Search} value={q} onChange={(v) => { setQ(v); if (!v) setTerm(''); }} placeholder="Tên, tên khác hoặc slug" /></div>
            <div className="w-[calc(50%-0.375rem)] sm:w-48"><Selector label="Hệ sinh thái" size="sm" options={[{ value: ALL, label: 'Tất cả' }, ...ECOSYSTEMS]} value={ecosystem} onChange={setEcosystem} /></div>
            <div className="w-[calc(50%-0.375rem)] sm:w-44"><Selector label={m.common.status} size="sm" options={[{ value: ALL, label: m.common.allStatuses }, ...(Object.keys(GAME_STATUS) as GameStatus[]).map((s) => ({ value: s, label: GAME_STATUS[s].text }))]} value={status} onChange={setStatus} /></div>
            <Button label="Tìm" type="submit" size="sm" />
          </form>
        }
        footer={data && data.total > 0 && (
          <>
            <span className="tabular-nums">{num(offset + 1)}–{num(Math.min(offset + LIMIT, data.total))} {m.common.of} {num(data.total)}</span>
            <Pagination page={offset / LIMIT + 1} pageSize={LIMIT} totalItems={data.total} onChange={(p) => setOffset((p - 1) * LIMIT)} size="sm" />
          </>
        )}
      >
        {error ? <div className="p-4"><LoadError text={error} onRetry={reload} /></div> : loading && !data ? <TableSkeleton /> : data?.items.length ? (
          <GamesTable items={data.items} onChanged={reload} />
        ) : <div className="py-10"><EmptyState icon={<Gamepad2 />} title="Không có game nào" description={filters ? 'Thử bỏ bớt bộ lọc.' : 'Thêm game đầu tiên, hoặc chạy lệnh nhập danh mục.'} actions={!filters ? add : undefined} /></div>}
      </Collection>
    </>
  );
}
