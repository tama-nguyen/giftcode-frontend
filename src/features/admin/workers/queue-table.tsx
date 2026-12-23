'use client';

import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { VStack } from '@astryxdesign/core/Stack';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import type { Queue } from '@/shared/api/admin/workers';
import { Play } from '@/ui/icons/lucide';
import { num } from '../labels';
import { RowActions } from '../shared/row-actions';
import { When } from '../shared/when';

export const QUEUE_TEXT: Record<string, string> = {
  'sync-source': 'Đồng bộ từng nguồn', 'scheduler-tick': 'Lên lịch đồng bộ (mỗi phút)', 'expire-codes': 'Chuyển code quá hạn sang hết hạn',
  'decay-confidence': 'Giảm điểm tin cậy code cũ', 'recompute-popularity': 'Tính lại độ phổ biến game', cleanup: 'Dọn dữ liệu cũ', 'check-signals': 'Kiểm tra tín hiệu có code mới',
};

type Row = Queue & Record<string, unknown>;
const n = (v: number, warn = false) => <Text hasTabularNumbers weight={warn && v ? 'semibold' : undefined} color={!v ? 'secondary' : undefined}>{num(v)}</Text>;

export function QueueTable({ queues, owner, busy, onRun }: { queues: Queue[]; owner: boolean; busy: boolean; onRun: (name: string) => void }) {
  return (
    <Table
      data={queues as Row[]}
      idKey="name"
      density="compact"
      dividers="rows"
      hasHover
      textOverflow="truncate"
      columns={[
        { key: 'name', header: 'Tác vụ', width: proportional(1.6, { minWidth: 220 }), renderCell: (q) => <VStack gap={0.5}><Text type="code" weight="semibold" maxLines={1}>{q.name}</Text><Text type="supporting" color="secondary" maxLines={1}>{QUEUE_TEXT[q.name] ?? (q.cron ? `Lịch ${q.cron}` : '')}</Text></VStack> },
        { key: 'waiting', header: 'Chờ', width: pixel(72), align: 'end', renderCell: (q) => n(q.counts.created + q.counts.retry) },
        { key: 'active', header: 'Đang chạy', width: pixel(96), align: 'end', renderCell: (q) => n(q.counts.active) },
        { key: 'completed', header: 'Xong', width: pixel(80), align: 'end', renderCell: (q) => n(q.counts.completed) },
        { key: 'failed', header: 'Lỗi', width: pixel(72), align: 'end', renderCell: (q) => n(q.counts.failed, true) },
        { key: 'lastOkAt', header: 'Chạy tốt', width: pixel(128), renderCell: (q) => <Text color="secondary"><When iso={q.lastOkAt} /></Text> },
        { key: 'lastFailedAt', header: 'Lỗi gần nhất', width: pixel(128), renderCell: (q) => <Text color="secondary"><When iso={q.lastFailedAt} /></Text> },
        {
          key: 'run', header: <VisuallyHidden>Thao tác</VisuallyHidden>, width: pixel(64), align: 'end',
          renderCell: (q) => (owner && q.runnable ? <RowActions label={q.name}><IconButton label={`Chạy ${q.name} ngay`} tooltip="Chạy ngay" size="sm" variant="ghost" icon={<Icon icon={Play} />} isDisabled={busy} onClick={() => onRun(q.name)} /></RowActions> : null),
        },
      ]}
    />
  );
}
