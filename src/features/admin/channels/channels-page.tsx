'use client';

import { Icon } from '@astryxdesign/core/Icon';
import { Button } from '@astryxdesign/core/Button';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Pagination } from '@astryxdesign/core/Pagination';
import { Selector } from '@astryxdesign/core/Selector';
import { VStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BOARD_PAGE_SIZE, CHANNEL_PLATFORMS, listChannelBoard, resolveAlert, type BoardFilter, type BoardRow } from '@/shared/api/admin/channels';
import { ClipboardPaste, Radio } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAction, useAdminQuery } from '../hooks';
import { num } from '../labels';
import { Collection, FilterBar } from '../shared/collection';
import { useGames } from '../shared/game-select';
import { LoadError, TableSkeleton } from '../shared/states';
import { replaceSearch } from '../codes/url-state';
import { BoardTable } from './board-table';
import { PLATFORM_LABEL } from './channel-links';
import { PasteCodesDialog } from './paste-codes-dialog';
import { boardSearch, readBoard } from './url-state';

const SORTS = [{ value: 'alert', label: 'Có tín hiệu trước' }, { value: 'popularity', label: 'Phổ biến' }, { value: 'name', label: 'Tên A–Z' }] as const;
const ECOSYSTEMS = [['vn', 'Việt Nam'], ['roblox', 'Roblox'], ['hoyoverse', 'HoYoverse'], ['kuro', 'Kuro'], ['mobile', 'Mobile'], ['other', 'Khác']] as const;

/** Every game with the places its codes are posted: open a channel, copy the post, paste it to publish the codes. */
export function ChannelsPage() {
  const params = useSearchParams();
  const filter = readBoard(params);
  const set = (patch: Partial<BoardFilter>) => replaceSearch(boardSearch({ ...filter, page: 1, ...patch }));
  const { data, error, loading, reload } = useAdminQuery(['code-channels', filter], () => listChannelBoard(filter));
  const { games } = useGames();
  const [pasting, setPasting] = useState<{ gameId?: string; alertId?: string } | null>(null);
  const { run } = useAction();
  const [q, setQ] = useState(filter.q);
  useEffect(() => {
    const term = q.trim();
    if (term === filter.q) return;
    const id = setTimeout(() => replaceSearch(boardSearch({ ...filter, q: term, page: 1 })), 300);
    return () => clearTimeout(id);
  }, [q, filter]);
  const nothingNew = async (r: BoardRow) => { if (r.alert && (await run(() => resolveAlert(r.alert!.id, 'done'), `Đã đóng tín hiệu của ${r.name}.`))) void reload(); };
  const sortLabel = SORTS.find((s) => s.value === filter.sort)?.label ?? SORTS[0].label;

  return (
    <>
      <PageHeader
        title="Kênh code"
        description="Link kênh chính thức của từng game. Bấm để mở, copy bài rồi dán để tách code."
        actions={<Button label="Dán code" variant="primary" icon={<Icon icon={ClipboardPaste} />} onClick={() => setPasting({})} />}
      />
      <Collection
        label="Kênh code theo game"
        toolbar={
          <FilterBar label="Lọc game" search={{ value: q, onChange: setQ, placeholder: 'Tìm game' }}>
            <Selector label="Kênh" isLabelHidden width={168} value={filter.platform || 'all'} onChange={(v) => set({ platform: v === 'all' ? '' : (v as BoardFilter['platform']) })}
              options={[{ value: 'all', label: 'Mọi kênh' }, ...CHANNEL_PLATFORMS.map((p) => ({ value: p, label: PLATFORM_LABEL[p] ?? p }))]} />
            <Selector label="Nhóm game" isLabelHidden width={160} value={filter.ecosystem || 'all'} onChange={(v) => set({ ecosystem: v === 'all' ? '' : v })}
              options={[{ value: 'all', label: 'Mọi nhóm' }, ...ECOSYSTEMS.map(([value, label]) => ({ value, label }))]} />
            <Switch label="Chỉ game có tín hiệu" value={filter.hasOpenAlert} onChange={(hasOpenAlert) => set({ hasOpenAlert })} />
            <DropdownMenu alignment="end" button={{ label: `Sắp xếp: ${sortLabel}`, variant: 'ghost' }} items={SORTS.map((s) => ({ label: s.label, onClick: () => set({ sort: s.value }) }))} />
          </FilterBar>
        }
        footer={data && data.total > 0 && <>
          <Text type="supporting" color="secondary" hasTabularNumbers>{num(data.total)} game</Text>
          {data.total > BOARD_PAGE_SIZE && <Pagination page={filter.page} pageSize={BOARD_PAGE_SIZE} totalItems={data.total} onChange={(page) => replaceSearch(boardSearch({ ...filter, page }))} size="sm" />}
        </>}
      >
        {error ? <VStack padding={4}><LoadError text={error} onRetry={reload} /></VStack> : loading && !data ? <TableSkeleton /> : data?.items.length ? (
          <BoardTable items={data.items} onPaste={(r) => setPasting({ gameId: r.gameId, alertId: r.alert?.id })} onNothingNew={nothingNew} />
        ) : <VStack paddingBlock={10}><EmptyState icon={<Radio />} title="Không có game nào khớp" description="Thử bỏ bớt bộ lọc." /></VStack>}
      </Collection>
      {pasting && <PasteCodesDialog games={games} gameId={pasting.gameId} alertId={pasting.alertId} onClose={() => setPasting(null)} onDone={() => { setPasting(null); void reload(); }} />}
    </>
  );
}
