import type { WorkerOverview } from '@/shared/api/admin/workers';
import { StatTile } from '@/ui/stat-tile';
import { ago, num } from '../labels';

/** Four figures: the web update queue, syncs that worked and failed in the last day, jobs running now. */
export function WorkerStats({ d }: { d: WorkerOverview }) {
  const runs = d.syncRuns24h;
  const failed = runs['failed'] ?? 0;
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <StatTile label="Cập nhật chờ gửi cho web" href="/admin/workers" tone={d.outbox.retrying ? 'warning' : 'success'} value={num(d.outbox.pending)}
        hint={d.outbox.retrying ? `${num(d.outbox.retrying)} đang thử lại${d.outbox.oldestSeconds === null ? '' : `, lâu nhất ${num(Math.round(d.outbox.oldestSeconds / 60))} phút`}` : d.outbox.lastProcessedAt ? `Gửi gần nhất ${ago(d.outbox.lastProcessedAt)}` : undefined} />
      <StatTile label="Đồng bộ thành công 24 giờ" href="/admin/sources" tone="success" value={num(runs['succeeded'] ?? 0)} hint={`${num(runs['running'] ?? 0)} lần đang chạy`} />
      <StatTile label="Đồng bộ lỗi 24 giờ" href="/admin/sources" tone={failed ? 'error' : 'success'} value={num(failed)} hint="Xem chi tiết ở Nguồn đồng bộ" />
      <StatTile label="Tác vụ đang chạy" href="/admin/workers" tone="accent" value={num(d.active.length)} hint={`${num(d.recentFailed.length)} tác vụ lỗi gần đây`} />
    </div>
  );
}
