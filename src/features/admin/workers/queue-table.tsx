'use client';

import { Button } from '@astryxdesign/core/Button';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import type { Queue } from '@/shared/api/contracts/admin';
import { Play } from '@/ui/icons/lucide';
import { num } from '../labels';
import { When } from '../shared/when';

export const QUEUE_TEXT: Record<string, string> = {
  'sync-source': 'Đồng bộ từng nguồn', 'scheduler-tick': 'Lên lịch đồng bộ (mỗi phút)', 'expire-codes': 'Chuyển code quá hạn sang hết hạn',
  'decay-confidence': 'Giảm điểm tin cậy code cũ', 'recompute-popularity': 'Tính lại độ phổ biến game', cleanup: 'Dọn dữ liệu cũ',
};

type Row = Queue & Record<string, unknown>;
const n = (v: number, danger = false) => <span className={danger && v ? 'font-semibold tabular-nums text-danger' : 'tabular-nums'}>{num(v)}</span>;

export function QueueTable({ queues, owner, busy, onRun }: { queues: Queue[]; owner: boolean; busy: boolean; onRun: (name: string) => void }) {
  return (
    <Table
      data={queues as Row[]}
      idKey="name"
      density="compact"
      dividers="rows"
      hasHover
      isStriped
      textOverflow="truncate"
      columns={[
        { key: 'name', header: 'Tác vụ', width: proportional(1.6, { minWidth: 220 }), renderCell: (q) => <div className="min-w-0 py-0.5"><p className="truncate font-mono text-small font-semibold">{q.name}</p><p className="truncate text-meta text-fg-muted">{QUEUE_TEXT[q.name] ?? ''}</p></div> },
        { key: 'cron', header: 'Lịch', width: pixel(120), renderCell: (q) => <span className="font-mono text-small text-fg-muted">{q.cron ?? '—'}</span> },
        { key: 'waiting', header: 'Chờ', width: pixel(72), align: 'end', renderCell: (q) => n(q.counts.created + q.counts.retry) },
        { key: 'active', header: 'Đang chạy', width: pixel(92), align: 'end', renderCell: (q) => n(q.counts.active) },
        { key: 'completed', header: 'Xong', width: pixel(80), align: 'end', renderCell: (q) => n(q.counts.completed) },
        { key: 'failed', header: 'Lỗi', width: pixel(72), align: 'end', renderCell: (q) => n(q.counts.failed, true) },
        { key: 'lastOkAt', header: 'Thành công gần nhất', width: pixel(150), renderCell: (q) => <When iso={q.lastOkAt} /> },
        { key: 'lastFailedAt', header: 'Lỗi gần nhất', width: pixel(130), renderCell: (q) => <When iso={q.lastFailedAt} /> },
        { key: 'run', header: <span className="sr-only">Thao tác</span>, width: pixel(120), align: 'end', renderCell: (q) => (owner && q.runnable ? <Button label="Chạy ngay" size="sm" icon={<Play className="size-4" aria-hidden />} isDisabled={busy} onClick={() => onRun(q.name)} /> : null) },
      ]}
    />
  );
}
