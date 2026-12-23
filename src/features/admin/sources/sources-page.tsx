'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Selector } from '@astryxdesign/core/Selector';
import { VStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { pixel, proportional, Table, type TableColumn } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { useState } from 'react';
import { listSources, syncSourceNow, updateSource, type SourceRow } from '@/shared/api/admin/sources';
import type { SourceHealth } from '@/shared/api/contracts/admin';
import { History, PencilLine, Plus, RefreshCw } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAction, useAdminQuery } from '../hooks';
import { useAdminI18n } from '../i18n';
import { num, RELIABILITY } from '../labels';
import { Collection, FilterBar } from '../shared/collection';
import { RowActions } from '../shared/row-actions';
import { LoadError, TableSkeleton } from '../shared/states';
import { HealthBadge, RunBadge } from '../shared/status';
import { When } from '../shared/when';
import { SourceDialog } from './source-dialog';
import { typeLabel } from './source-options';
import { SourceRunsDialog } from './source-runs-dialog';

type Row = SourceRow & Record<string, unknown>;
const ALL = 'all';
const HEALTHS: SourceHealth[] = ['failing', 'paused', 'stale', 'idle', 'ok'];

export function SourcesPage() {
  const { m } = useAdminI18n();
  const { data, error, loading, reload } = useAdminQuery(['sources'], listSources);
  const [editing, setEditing] = useState<SourceRow | 'new' | null>(null);
  const [runs, setRuns] = useState<SourceRow | null>(null);
  const [q, setQ] = useState('');
  const [health, setHealth] = useState(ALL);
  const { run, busy } = useAction();
  const supported = data?.supportedTypes ?? [];
  const toggle = (s: SourceRow) => run(() => updateSource(s.id, { enabled: !s.enabled }), s.enabled ? 'Đã tạm dừng nguồn.' : 'Đã bật nguồn.').then((ok) => { if (ok) void reload(); });
  const sync = (s: SourceRow) => run(() => syncSourceNow(s.id), `Đã xếp lịch đồng bộ ${s.name}. Kết quả hiện sau ít phút.`).then((ok) => { if (ok) void reload(); });
  const term = q.trim().toLowerCase();
  const items = (data?.items ?? []).filter((s) => (health === ALL || s.health === health) && (!term || s.name.toLowerCase().includes(term) || s.type.includes(term))) as Row[];

  const columns: TableColumn<Row>[] = [
    { key: 'name', header: 'Nguồn', width: proportional(1.6, { minWidth: 220 }), renderCell: (s) => <VStack gap={0.5}><Text weight="semibold" maxLines={1}>{s.name}</Text><Text type="supporting" color="secondary" maxLines={1}>{typeLabel(s.type)} · {RELIABILITY[s.reliability]}{s.catalogKey ? ' · danh mục' : ''}</Text></VStack> },
    { key: 'games', header: 'Game', width: proportional(1.2, { minWidth: 150 }), renderCell: (s) => { const n = s.games.map((g) => g.name); return n.length ? <Text maxLines={1}>{n.join(', ')}</Text> : <Text color="secondary">Chưa gắn game</Text>; } },
    { key: 'health', header: 'Sức khỏe', width: pixel(168), renderCell: (s) => <VStack gap={0.5} hAlign="start"><HealthBadge health={s.health} />{(s.pausedReason || s.consecutiveFailures > 0) && <Text type="supporting" color="secondary" maxLines={1}>{s.pausedReason ?? `${num(s.consecutiveFailures)} lần lỗi liên tiếp`}</Text>}</VStack> },
    { key: 'lastRun', header: 'Lần chạy gần nhất', width: pixel(150), renderCell: (s) => s.lastRun ? <VStack gap={0.5} hAlign="start"><RunBadge status={s.lastRun.status} /><Text type="supporting" color="secondary"><When iso={s.lastRun.startedAt} /> · {num(s.lastRun.codesNew)} code mới</Text></VStack> : <Text color="secondary">Chưa chạy</Text> },
    { key: 'next', header: 'Lần tới', width: pixel(120), renderCell: (s) => <VStack gap={0.5}><Text color="secondary"><When iso={s.enabled ? s.nextRunAt : null} empty="—" /></Text><Text type="supporting" color="secondary" hasTabularNumbers>mỗi {num(s.syncIntervalMinutes)} phút</Text></VStack> },
    { key: 'enabled', header: 'Bật', width: pixel(64), renderCell: (s) => <Switch label={`Bật nguồn ${s.name}`} isLabelHidden size="sm" value={s.enabled} isDisabled={busy || (!s.enabled && !supported.includes(s.type))} onChange={() => toggle(s)} /> },
    {
      key: 'actions', header: <VisuallyHidden>{m.common.actions}</VisuallyHidden>, width: pixel(80), align: 'end',
      renderCell: (s) => (
        <RowActions label={s.name} menu={[{ label: 'Lịch sử chạy và lỗi', icon: History, onClick: () => setRuns(s) }, { label: 'Sửa nguồn', icon: PencilLine, onClick: () => setEditing(s) }]}>
          <IconButton label={`Đồng bộ ${s.name}`} tooltip={supported.includes(s.type) ? 'Đồng bộ ngay' : 'Loại nguồn này chưa có bộ đồng bộ tự động'} size="sm" variant="ghost" icon={<Icon icon={RefreshCw} />} isDisabled={busy || !supported.includes(s.type)} onClick={() => sync(s)} />
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Nguồn đồng bộ"
        description="Nơi hệ thống tự lấy code. Nguồn cộng đồng luôn vào hàng duyệt; nguồn tin cậy được tự đăng ở trạng thái Mới cập nhật."
        actions={<><Button label={m.shell.reload} icon={<Icon icon={RefreshCw} />} onClick={() => reload()} /><Button label="Thêm nguồn" variant="primary" icon={<Icon icon={Plus} />} onClick={() => setEditing('new')} /></>}
      />
      <Collection
        label="Danh sách nguồn"
        toolbar={
          <FilterBar label="Lọc nguồn" search={{ value: q, onChange: setQ, placeholder: 'Tìm theo tên hoặc loại nguồn' }}>
            <Selector label="Sức khỏe" isLabelHidden width={200} options={[{ value: ALL, label: 'Mọi sức khỏe' }, ...HEALTHS.map((h) => ({ value: h, label: m.health[h] }))]} value={health} onChange={setHealth} />
          </FilterBar>
        }
        footer={data && <Text type="supporting" color="secondary" hasTabularNumbers>{num(items.length)} {m.common.of} {num(data.items.length)} nguồn</Text>}
      >
        {error ? <VStack padding={4}><LoadError text={error} onRetry={reload} /></VStack> : loading && !data ? <TableSkeleton rows={6} /> : items.length ? (
          <Table data={items} idKey="id" columns={columns} density="compact" dividers="rows" hasHover textOverflow="truncate" />
        ) : <VStack paddingBlock={10}><EmptyState icon={<RefreshCw />} title={data?.items.length ? m.common.noResults : 'Chưa có nguồn nào'} description={data?.items.length ? m.common.noResultsHint : 'Thêm nguồn, hoặc chạy lệnh nhập danh mục để tạo nguồn đã khai cho từng game.'} /></VStack>}
      </Collection>
      {editing && <SourceDialog source={editing === 'new' ? undefined : editing} supported={supported} onClose={() => setEditing(null)} onDone={() => { setEditing(null); void reload(); }} />}
      {runs && <SourceRunsDialog source={runs} onClose={() => setRuns(null)} />}
    </>
  );
}
