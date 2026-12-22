import type { WorkerOverview } from '@/shared/api/contracts/admin';
import { Activity, Inbox, RefreshCw } from '@/ui/icons/lucide';
import { StatTile } from '@/ui/stat-tile';
import { ago, num } from '../labels';

/** Three health numbers: is the worker alive, is the outbox draining, how did syncs go in the last day. */
export function WorkerStats({ d }: { d: WorkerOverview }) {
  const runs = d.syncRuns24h;
  const failed = runs['failed'] ?? 0;
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 xl:gap-4">
      <StatTile icon={Activity} label="Tiến trình nền" href="/admin/workers" tone={d.worker.alive ? 'success' : 'danger'} value={d.worker.alive ? 'Đang chạy' : 'Không chạy'} alert={!d.worker.alive}
        hint={d.worker.lastSeenAt ? `Lần cuối thấy: ${ago(d.worker.lastSeenAt)}` : 'Chưa thấy lần nào. Chạy node dist/worker.js trong apps/api.'} />
      <StatTile icon={Inbox} label="Hàng gửi cập nhật cho web" href="/admin/workers" tone={d.outbox.retrying ? 'warning' : 'brand'} value={`${num(d.outbox.pending)} chờ`}
        hint={d.outbox.retrying ? `${num(d.outbox.retrying)} đang thử lại, lâu nhất ${num(Math.round(d.outbox.oldestSeconds / 60))} phút` : d.outbox.lastProcessedAt ? `Gửi gần nhất: ${ago(d.outbox.lastProcessedAt)}` : undefined} />
      <StatTile icon={RefreshCw} label="Đồng bộ 24 giờ qua" href="/admin/sources" tone={failed ? 'warning' : 'success'} value={`${num(runs['succeeded'] ?? 0)} OK`} hint={`${num(failed)} lỗi · ${num(runs['running'] ?? 0)} đang chạy`} />
    </div>
  );
}
