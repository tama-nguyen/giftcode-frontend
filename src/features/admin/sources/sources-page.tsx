'use client';

import { Button } from '@astryxdesign/core/Button';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Selector } from '@astryxdesign/core/Selector';
import { Switch } from '@astryxdesign/core/Switch';
import { pixel, proportional, Table, type TableColumn } from '@astryxdesign/core/Table';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useMemo, useState } from 'react';
import type { SourceHealth, SourceItem, SourceList } from '@/shared/api/contracts/admin';
import { Ellipsis, History, PencilLine, Plus, RefreshCw, Search } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { admin } from '@/shared/api/admin/client';
import { useAction, useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { num, RELIABILITY } from '../labels';
import { Collection } from '../shared/collection';
import { gameName, useGames } from '../shared/game-select';
import { LoadError, TableSkeleton } from '../shared/states';
import { HealthBadge, RunBadge } from '../shared/status';
import { When } from '../shared/when';
import { SourceDialog } from './source-dialog';
import { typeLabel } from './source-options';
import { SourceRunsDialog } from './source-runs-dialog';

type Row = SourceItem & Record<string, unknown>;
const ALL = 'all';
const HEALTHS: SourceHealth[] = ['failing', 'paused', 'stale', 'idle', 'ok'];

export function SourcesPage() {
  const { m } = useAdminI18n();
  const { data, error, loading, reload } = useAdmin<SourceList>('/sources');
  const { games } = useGames();
  const names = useMemo(() => new Map(games.map((g) => [g.id, gameName(g)])), [games]);
  const [editing, setEditing] = useState<SourceItem | 'new' | null>(null);
  const [runs, setRuns] = useState<SourceItem | null>(null);
  const [q, setQ] = useState('');
  const [health, setHealth] = useState(ALL);
  const { run, busy } = useAction();
  const supported = data?.supportedTypes ?? [];
  const toggle = (s: SourceItem) => run(() => admin(`/sources/${s.id}`, { method: 'PATCH', body: { enabled: !s.enabled } }), s.enabled ? 'Đã tạm dừng nguồn.' : 'Đã bật nguồn.').then((ok) => { if (ok) void reload(); });
  const sync = (s: SourceItem) => run(() => admin(`/sources/${s.id}/sync`, { method: 'POST' }), `Đã xếp lịch đồng bộ ${s.name}. Kết quả hiện sau ít phút.`).then((ok) => { if (ok) void reload(); });
  const term = q.trim().toLowerCase();
  const items = (data?.items ?? []).filter((s) => (health === ALL || s.health === health) && (!term || s.name.toLowerCase().includes(term) || s.type.includes(term))) as Row[];
  const gamesOf = (s: SourceItem) => s.game_ids.map((id) => names.get(String(id)) ?? `#${id}`);

  const columns: TableColumn<Row>[] = [
    { key: 'name', header: 'Nguồn', width: proportional(1.6, { minWidth: 220 }), renderCell: (s) => <div className="min-w-0 py-0.5"><p className="truncate font-medium text-fg" title={s.name}>{s.name}</p><p className="truncate text-meta text-fg-muted">{typeLabel(s.type)} · {RELIABILITY[s.reliability]}{s.catalog_key ? ' · danh mục' : ''}</p></div> },
    { key: 'games', header: 'Game', width: proportional(1.2, { minWidth: 160 }), renderCell: (s) => { const n = gamesOf(s); return n.length ? <span title={n.join(', ')}>{n.join(', ')}</span> : <span className="text-fg-subtle">Chưa gắn game</span>; } },
    { key: 'health', header: 'Sức khỏe', width: pixel(170), renderCell: (s) => <div className="min-w-0"><HealthBadge health={s.health} />{(s.paused_reason || s.consecutive_failures > 0) && <p className="mt-0.5 truncate text-meta text-danger" title={s.paused_reason ?? undefined}>{s.paused_reason ?? `${num(s.consecutive_failures)} lần lỗi liên tiếp`}</p>}</div> },
    { key: 'last_run', header: 'Lần chạy gần nhất', width: pixel(190), renderCell: (s) => s.last_run ? <div className="flex items-center gap-2"><RunBadge status={s.last_run.status} /><span className="text-small text-fg-muted"><When iso={s.last_run.started_at} /></span></div> : <span className="text-fg-subtle">Chưa chạy</span> },
    { key: 'codes_new', header: 'Code mới', width: pixel(92), align: 'end', renderCell: (s) => <span className="tabular-nums">{s.last_run ? num(s.last_run.codes_new ?? 0) : '—'}</span> },
    { key: 'next', header: 'Lần tới', width: pixel(120), renderCell: (s) => <span className="text-small text-fg-muted" title={`mỗi ${s.sync_interval_minutes} phút`}><When iso={s.enabled ? s.next_run_at : null} empty="—" /></span> },
    { key: 'interval', header: 'Chu kỳ', width: pixel(96), align: 'end', renderCell: (s) => <span className="tabular-nums text-fg-muted">{num(s.sync_interval_minutes)}′</span> },
    { key: 'enabled', header: 'Bật', width: pixel(72), renderCell: (s) => <Switch label={`Bật nguồn ${s.name}`} isLabelHidden size="sm" value={s.enabled} isDisabled={busy || (!s.enabled && !supported.includes(s.type))} onChange={() => toggle(s)} /> },
    {
      key: 'actions', header: <span className="sr-only">{m.common.actions}</span>, width: pixel(140), align: 'end',
      renderCell: (s) => (
        <div className="flex justify-end gap-1">
          <Button label="Đồng bộ" size="sm" icon={<RefreshCw className="size-4" aria-hidden />} isDisabled={busy || !supported.includes(s.type)} tooltip={supported.includes(s.type) ? undefined : 'Loại nguồn này chưa có bộ đồng bộ tự động'} onClick={() => sync(s)} />
          <DropdownMenu alignment="end" hasChevron={false} button={{ label: `Thao tác với ${s.name}`, variant: 'ghost', size: 'sm', isIconOnly: true, icon: <Ellipsis className="size-4" aria-hidden /> }}
            items={[{ label: 'Lịch sử chạy và lỗi', icon: <History className="size-4" aria-hidden />, onClick: () => setRuns(s) }, { label: 'Sửa nguồn', icon: <PencilLine className="size-4" aria-hidden />, onClick: () => setEditing(s) }]} />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Nguồn đồng bộ"
        description="Nơi hệ thống tự lấy code. Nguồn cộng đồng luôn vào hàng duyệt; nguồn tin cậy được tự đăng ở trạng thái Mới cập nhật."
        actions={<><Button label={m.shell.reload} icon={<RefreshCw className="size-4" aria-hidden />} onClick={() => reload()} /><Button label="Thêm nguồn" variant="primary" icon={<Plus className="size-4" aria-hidden />} onClick={() => setEditing('new')} /></>}
      />
      <Collection
        label="Danh sách nguồn"
        toolbar={<>
          <div className="min-w-56 flex-1"><TextInput label="Tìm nguồn" type="search" size="sm" startIcon={Search} value={q} onChange={setQ} placeholder="Tên hoặc loại nguồn" /></div>
          <div className="w-full sm:w-52"><Selector label="Sức khỏe" size="sm" options={[{ value: ALL, label: m.common.allStatuses }, ...HEALTHS.map((h) => ({ value: h, label: m.health[h] }))]} value={health} onChange={setHealth} /></div>
        </>}
        footer={data && <span className="tabular-nums">{num(items.length)} {m.common.of} {num(data.items.length)}</span>}
      >
        {error ? <div className="p-4"><LoadError text={error} onRetry={reload} /></div> : loading && !data ? <TableSkeleton rows={6} /> : items.length ? (
          <Table data={items} idKey="id" columns={columns} density="compact" dividers="rows" hasHover isStriped textOverflow="truncate" />
        ) : <div className="py-10"><EmptyState icon={<RefreshCw />} title={data?.items.length ? m.common.noResults : 'Chưa có nguồn nào'} description={data?.items.length ? m.common.noResultsHint : 'Thêm nguồn, hoặc chạy lệnh nhập danh mục để tạo nguồn đã khai cho từng game.'} /></div>}
      </Collection>
      {editing && <SourceDialog source={editing === 'new' ? undefined : editing} games={games} supported={supported} onClose={() => setEditing(null)} onDone={() => { setEditing(null); void reload(); }} />}
      {runs && <SourceRunsDialog source={runs} onClose={() => setRuns(null)} />}
    </>
  );
}
