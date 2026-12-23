'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Switch } from '@astryxdesign/core/Switch';
import type { AdKind, Placement } from '@/shared/api/contracts/admin';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { Lock } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { PageHeader } from '@/ui/page-header';
import { deletePartner, deletePlacement, getAdsOverview, setAdsEnabled, togglePartner, togglePlacement, type PartnerKind } from '@/shared/api/admin/ads';
import { useAction, useAdminQuery } from '../hooks';
import { useConfirm } from '../shared/confirm';
import { PageSections, SettingsSection } from '../shared/page-section';
import { useGames } from '../shared/game-select';
import { LoadError } from '../shared/states';
import { useMe } from '../shell/admin-shell';
import { PartnerCard } from './partner-card';
import { bannerName } from './banner-chip';
import { PlacementsSection } from './placements-section';

export function AdsPage() {
  const { owner } = useMe();
  if (!owner) return <><PageHeader title="Quảng cáo" /><Panel><EmptyState icon={<Lock />} title="Chỉ owner được xem mục này" description="Editor nhập và duyệt code; cấu hình quảng cáo do owner quản lý." /></Panel></>;
  return <AdsOwnerView />;
}

function AdsOwnerView() {
  const { data, error, reload } = useAdminQuery(['ads'], getAdsOverview);
  const { games } = useGames();
  const { run, busy } = useAction();
  const confirm = useConfirm();
  const act = (fn: () => Promise<unknown>, done: string) => run(fn, done).then((ok) => { if (ok) void reload(); });
  const setGlobal = (enabled: boolean) => act(() => setAdsEnabled(enabled), enabled ? 'Đã bật quảng cáo trên toàn trang.' : 'Đã tắt quảng cáo trên toàn trang.');
  const toggle = (kind: AdKind, id: string, enabled: boolean) => act(() => (kind === 'placements' ? togglePlacement(id, enabled) : togglePartner(kind, id, enabled)), enabled ? 'Đã bật.' : 'Đã tắt.');
  async function removePlacement(p: Placement) {
    if ((await confirm({ title: `Xóa banner "${bannerName(p)}"?`, confirm: 'Xóa', danger: true })).ok) await act(() => deletePlacement(p.id), 'Đã xóa banner.');
  }
  async function removeItem(kind: PartnerKind, id: string, label: string) {
    if ((await confirm({ title: `Xóa "${label}"?`, confirm: 'Xóa', danger: true })).ok) await act(() => deletePartner(kind, id), 'Đã xóa.');
  }
  return (
    <>
      <PageHeader title="Quảng cáo" description="Thay đổi có hiệu lực sau khi trang được làm mới (thường dưới một phút), không cần triển khai lại." />
      {error && <LoadError text={error} onRetry={reload} />}
      {!data && !error && <Skeleton height={112} />}
      {data && (
        <PageSections>
          <SettingsSection id="ads-global" title="Công tắc tổng" description="Thắng mọi cài đặt bên dưới. Tắt thì trang công khai không còn thẻ hay script quảng cáo nào.">
            <Panel>
              <HStack gap={4} vAlign="center">
                <StackItem size="fill">
                  <VStack gap={1}>
                    <HStack gap={2} vAlign="center"><StatusDot variant={data.adsEnabled ? 'success' : 'warning'} label={data.adsEnabled ? 'Đang bật' : 'Đang tắt'} /><Text weight="semibold" role="status">{data.adsEnabled ? 'Quảng cáo đang bật' : 'Quảng cáo đang tắt'}</Text></HStack>
                    <Text type="supporting" color="secondary">{`${data.placements.filter((p) => p.enabled).length} banner đang bật sẽ ${data.adsEnabled ? 'hiện' : 'hiện khi bật công tắc'}.`}</Text>
                  </VStack>
                </StackItem>
                <Switch label="Công tắc quảng cáo toàn trang" isLabelHidden value={data.adsEnabled} isDisabled={busy} onChange={() => setGlobal(!data.adsEnabled)} />
              </HStack>
            </Panel>
          </SettingsSection>
          <PlacementsSection items={data.placements} games={games} busy={busy} onToggle={(p) => toggle('placements', p.id, !p.enabled)} onDelete={removePlacement} onChanged={reload} />
          <PartnerCard kind="sponsored" d={data} games={games} busy={busy} onToggle={toggle} onDelete={removeItem} onAdded={reload} />
          <PartnerCard kind="affiliates" d={data} games={games} busy={busy} onToggle={toggle} onDelete={removeItem} onAdded={reload} />
        </PageSections>
      )}
    </>
  );
}
