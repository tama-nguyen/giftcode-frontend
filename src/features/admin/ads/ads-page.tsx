'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Switch } from '@astryxdesign/core/Switch';
import type { AdsOverview, Placement } from '@/shared/api/contracts/admin';
import { Lock, Megaphone } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';
import { PageHeader } from '@/ui/page-header';
import { admin } from '@/shared/api/admin/client';
import { useAction, useAdmin } from '../hooks';
import { useConfirm } from '../shared/confirm';
import { useGames } from '../shared/game-select';
import { LoadError } from '../shared/states';
import { useMe } from '../shell/admin-shell';
import { PartnerCard } from './partner-card';
import { PlacementsCard } from './placements-card';

export function AdsPage() {
  const { owner } = useMe();
  if (!owner) return <><PageHeader title="Quảng cáo" /><div className="rounded-card border border-border bg-surface py-10"><EmptyState icon={<Lock />} title="Chỉ owner được xem mục này" description="Editor nhập và duyệt code; cấu hình quảng cáo do owner quản lý." /></div></>;
  return <AdsOwnerView />;
}

function AdsOwnerView() {
  const { data, error, reload } = useAdmin<AdsOverview>('/ads');
  const { games } = useGames();
  const { run, busy } = useAction();
  const confirm = useConfirm();
  const act = (fn: () => Promise<unknown>, done: string) => run(fn, done).then((ok) => { if (ok) void reload(); });
  const setGlobal = (enabled: boolean) => act(() => admin('/ads/enabled', { method: 'PUT', body: { enabled } }), enabled ? 'Đã bật quảng cáo trên toàn trang.' : 'Đã tắt quảng cáo trên toàn trang.');
  const toggle = (kind: 'placements' | 'sponsored' | 'affiliates', id: string, enabled: boolean) => act(() => admin(`/ads/toggle/${kind}/${id}`, { method: 'PATCH', body: { enabled } }), enabled ? 'Đã bật.' : 'Đã tắt.');
  async function removePlacement(p: Placement) {
    if ((await confirm({ title: `Xóa vị trí ${p.slot_key}?`, confirm: 'Xóa', danger: true })).ok) await act(() => admin(`/ads/placements/${p.id}`, { method: 'DELETE' }), 'Đã xóa vị trí.');
  }
  async function removeItem(kind: 'sponsored' | 'affiliates', id: string, label: string) {
    if ((await confirm({ title: `Xóa "${label}"?`, confirm: 'Xóa', danger: true })).ok) await act(() => admin(`/ads/${kind}/${id}`, { method: 'DELETE' }), 'Đã xóa.');
  }
  return (
    <>
      <PageHeader title="Quảng cáo" description="Thay đổi có hiệu lực sau khi trang được làm mới (thường dưới một phút), không cần triển khai lại." />
      {error && <LoadError text={error} onRetry={reload} />}
      {!data && !error && <Skeleton height={112} />}
      {data && (
        <div className="flex flex-col gap-4">
          <section className={cn('flex flex-wrap items-center gap-4 rounded-card border p-5', data.adsEnabled ? 'border-border bg-surface' : 'border-warning bg-warning-subtle')}>
            <span className={cn('grid size-11 place-items-center rounded-control', data.adsEnabled ? 'bg-success-subtle text-success' : 'bg-surface text-warning')}><Megaphone className="size-5" aria-hidden /></span>
            <div className="min-w-0 flex-1">
              <p className="text-section font-semibold" role="status">{data.adsEnabled ? 'Quảng cáo đang bật' : 'Quảng cáo đang tắt'}</p>
              <p className="text-body text-fg-muted">Công tắc tổng thắng mọi cài đặt bên dưới. Tắt thì trang công khai không còn thẻ hay script quảng cáo nào.</p>
            </div>
            <Switch label="Công tắc quảng cáo toàn trang" isLabelHidden value={data.adsEnabled} isDisabled={busy} onChange={() => setGlobal(!data.adsEnabled)} />
          </section>
          <PlacementsCard items={data.placements} busy={busy} onToggle={(p) => toggle('placements', p.id, !p.enabled)} onDelete={removePlacement} onAdded={reload} />
          <div className="grid items-start gap-4 xl:grid-cols-2">
            <PartnerCard kind="sponsored" d={data} games={games} busy={busy} onToggle={toggle} onDelete={removeItem} onAdded={reload} />
            <PartnerCard kind="affiliates" d={data} games={games} busy={busy} onToggle={toggle} onDelete={removeItem} onAdded={reload} />
          </div>
        </div>
      )}
    </>
  );
}
