'use client';

import { Icon } from '@astryxdesign/core/Icon';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { Tooltip } from '@astryxdesign/core/Tooltip';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { pixel, proportional, Table, type TableColumn } from '@astryxdesign/core/Table';
import type { BoardRow } from '@/shared/api/admin/channels';
import { CircleCheck, ClipboardPaste, PencilLine, Search } from '@/ui/icons/lucide';
import { useAdminI18n } from '../i18n';
import { RowActions } from '../shared/row-actions';
import { When } from '../shared/when';
import { ChannelLinks } from './channel-links';

type Row = BoardRow & Record<string, unknown>;
type Props = { items: BoardRow[]; onPaste: (r: BoardRow) => void; onNothingNew: (r: BoardRow) => void };

const ECOSYSTEM: Record<string, string> = { vn: 'Việt Nam', roblox: 'Roblox', hoyoverse: 'HoYoverse', kuro: 'Kuro', mobile: 'Mobile', other: 'Khác' };

/** One row per game: its signal, its channels as links, a 48-hour search, the newest code, then paste. */
export function BoardTable({ items, onPaste, onNothingNew }: Props) {
  const { m } = useAdminI18n();
  const columns: TableColumn<Row>[] = [
    {
      key: 'name', header: 'Game', width: proportional(1, { minWidth: 180 }),
      renderCell: (r) => (
        <VStack gap={0.5}>
          <Text weight="semibold" maxLines={1}>{r.name}</Text>
          <Text type="supporting" color="secondary" maxLines={1}>{ECOSYSTEM[r.ecosystem] ?? r.ecosystem}</Text>
        </VStack>
      ),
    },
    {
      key: 'alert', header: 'Tín hiệu', width: pixel(140),
      renderCell: (r) => r.alert ? (
        <VStack gap={0.5}>
          <Tooltip content={r.alert.summary}><Badge variant="warning" label="Có cập nhật" /></Tooltip>
          <Text type="supporting" color="secondary"><When iso={r.alert.createdAt} /></Text>
        </VStack>
      ) : <Text color="disabled">—</Text>,
    },
    { key: 'channels', header: 'Kênh', width: proportional(2, { minWidth: 260 }), renderCell: (r) => r.channels.length ? <ChannelLinks channels={r.channels} gameName={r.name} /> : <Badge variant="neutral" label="Thiếu kênh" /> },
    { key: 'search', header: 'Tìm nhanh', width: pixel(136), renderCell: (r) => <Button label="Google 48h" size="sm" variant="ghost" icon={<Icon icon={Search} />} href={r.searchUrl} target="_blank" rel="noopener noreferrer" tooltip={`Tìm code ${r.name} đăng trong 2 ngày qua`} /> },
    { key: 'lastCodeAt', header: 'Code gần nhất', width: pixel(124), renderCell: (r) => <Text color="secondary"><When iso={r.lastCodeAt} empty="Chưa có" /></Text> },
    {
      key: 'actions', header: <VisuallyHidden>{m.common.actions}</VisuallyHidden>, width: pixel(168), align: 'end',
      renderCell: (r) => (
        <RowActions
          label={r.name}
          menu={[
            ...(r.alert ? [{ label: 'Không có code mới', icon: CircleCheck, onClick: () => onNothingNew(r) }] : []),
            { label: r.channels.length ? 'Sửa kênh' : 'Thêm kênh', icon: PencilLine, href: `/admin/games/${r.gameId}` },
          ]}
        >
          <Button label="Dán code" size="sm" variant={r.alert ? 'primary' : 'secondary'} icon={<Icon icon={ClipboardPaste} />} onClick={() => onPaste(r)} />
        </RowActions>
      ),
    },
  ];
  return <Table data={items as Row[]} idKey="gameId" columns={columns} density="compact" dividers="rows" hasHover textOverflow="truncate" />;
}
