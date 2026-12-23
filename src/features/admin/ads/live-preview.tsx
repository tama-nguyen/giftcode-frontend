'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Card } from '@astryxdesign/core/Card';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useCallback, useState } from 'react';
import { ADSENSE_HEIGHT } from '@/features/site/ad-slot';
import { PartnerCard } from '@/features/site/partner-card';
import { t, type Locale } from '@/lib/i18n';
import type { PageType } from '@/shared/api/admin/ads';
import type { GameItem, Placement } from '@/shared/api/contracts/admin';
import { Plus } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';
import { Panel } from '@/ui/panel';
import { PAGE_TYPE } from '../labels';
import { slotOf, SLOTS, type Slot } from './ad-slots';
import { BannerChip, type BannerActions } from './banner-chip';
import type { Board } from './board-dnd';
import { isIn, unplaced } from './move-rules';
import { PageFrame } from './page-frame';
import { PageTabs } from './page-tabs';
import { isLive, previewPath, shownIn } from './preview-page';
import { SlotCell } from './slot-cell';
import { SpotOverlay } from './spot-overlay';

const WIDTH = { desktop: 1440, phone: 390 };
type Device = keyof typeof WIDTH;
type Props = { board: Board; games: GameItem[]; actions: BannerActions; onAdd: (slot: Slot) => void };

/** The public pages as readers see them, with the banners in place. Drag a banner from the list or from the page to a slot; holding it over a tab opens that page. */
export function LivePreview({ board, games, actions, onAdd }: Props) {
  const { items, dragged, locked } = board;
  const [page, setPage] = useState<PageType>('game_detail');
  const [device, setDevice] = useState<Device>('desktop');
  const [locale, setLocale] = useState<Locale>('vi');
  const [seen, setSeen] = useState({ path: '', keys: [] as string[] });
  const onSpots = useCallback((of: string, keys: string[]) => setSeen((old) => (old.path === of && old.keys.join() === keys.join() ? old : { path: of, keys })), []);
  const path = previewPath(page, locale, games);
  const slots = SLOTS.filter((s) => s.page === page);
  const cell = (slot: Slot) => <SlotCell key={slot.key} slot={slot} items={items} dragged={dragged} busy={locked} actions={actions} onAdd={onAdd} onPage />;
  const corner = slots.find((s) => s.partnerOnly);
  const missing = path && seen.path === path ? slots.filter((s) => s !== corner && !seen.keys.includes(s.key)) : [];
  const placeOf = (p: Placement) => { const s = slotOf(p.slotKey); return s && isIn(p, s) ? `${PAGE_TYPE[s.page]}: ${s.name}` : 'Chưa đặt chỗ'; };
  return (
    <VStack gap={4} hAlign="stretch">
      <HStack gap={3} vAlign="center" wrap="wrap">
        <StackItem size="fill"><PageTabs page={page} onChange={setPage} /></StackItem>
        <SegmentedControl label="Khổ màn hình" size="sm" value={device} onChange={(v) => setDevice(v as Device)}>
          <SegmentedControlItem value="desktop" label="Máy tính" /><SegmentedControlItem value="phone" label="Điện thoại" />
        </SegmentedControl>
        <SegmentedControl label="Ngôn ngữ trang xem trước" size="sm" value={locale} onChange={(v) => setLocale(v as Locale)}>
          <SegmentedControlItem value="vi" label="VI" /><SegmentedControlItem value="en" label="EN" />
        </SegmentedControl>
      </HStack>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <VStack gap={3} hAlign="stretch">
          <Card padding={0}>
            {path ? (
              <PageFrame path={path} width={WIDTH[device]} onSpots={onSpots} corner={corner && cell(corner)} content={(key) => { const s = slotOf(key); return s && <SlotContent slot={s} banner={shownIn(items, s, locale)} locale={locale} />; }}>
                {(spots) => spots.map((spot) => { const s = slotOf(spot.key); return s && <SpotOverlay key={spot.key} spot={spot} slot={s} banner={shownIn(items, s, locale)} board={board} actions={actions} onAdd={onAdd} />; })}
              </PageFrame>
            ) : <EmptyState title="Chưa có game nào để xem trước" description="Cần một game đã đăng, đang bật quảng cáo và có code còn hạn." />}
          </Card>
          {missing.length > 0 && <Panel title="Ô không thấy ở bản xem trước này" subtitle="Ô chỉ hiện ở khổ màn hình khác, hoặc trang chưa đủ nội dung. Vẫn thả banner vào được.">{missing.map(cell)}</Panel>}
        </VStack>
        <Panel title="Banner" subtitle="Kéo vào trang bên trái."
          actions={<DropdownMenu alignment="end" button={{ label: 'Thêm banner', size: 'sm', icon: <Plus />, isDisabled: locked }} items={SLOTS.map((s) => ({ label: `${PAGE_TYPE[s.page]}: ${s.name}`, onClick: () => onAdd(s) }))} />}>
          {unplaced(items).length > 0 && <Banner status="warning" title="Có banner chưa đặt chỗ" description="Trang công khai không còn ô của chúng nên chúng không hiện." />}
          {items.length === 0 && <Text type="supporting" color="secondary">Chưa có banner. Bấm Thêm banner, hoặc dấu cộng trên một ô của trang.</Text>}
          <div className="grid max-h-[60dvh] grid-cols-1 gap-2 overflow-y-auto">{items.map((p) => <BannerChip key={p.id} banner={p} items={items} busy={locked} actions={actions} place={placeOf(p)} />)}</div>
        </Panel>
      </div>
    </VStack>
  );
}

/** What stands in the slot. AdSense is a grey box of its size: loading real ads here would count as invalid views. */
function SlotContent({ slot, banner, locale }: { slot: Slot; banner: Placement | null; locale: Locale }) {
  if (!banner) return <Card variant="muted" padding={6}><Text color="secondary">Ô trống</Text></Card>;
  const off = !isLive(banner) && 'opacity-50';
  if (banner.provider !== 'adsense') return <PartnerCard placement={banner} m={t(locale)} className={cn(off)} />;
  const height = ADSENSE_HEIGHT[slot.desktopOnly ? 'desktop' : 'inline'];
  return <div className={cn(off)}><Card variant="muted" padding={4} minHeight={height}><Text color="secondary">{`Quảng cáo AdSense, cao khoảng ${height}px`}</Text></Card></div>;
}
