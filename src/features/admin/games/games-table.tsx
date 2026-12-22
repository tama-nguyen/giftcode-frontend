'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Link } from '@astryxdesign/core/Link';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { pixel, proportional, Table, type TableColumn } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { GameIcon } from '@/features/site/game-icon';
import type { GameItem } from '@/shared/api/contracts/admin';
import { ExternalLink, PencilLine } from '@/ui/icons/lucide';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';
import { gameName } from '../shared/game-select';
import { RowActions } from '../shared/row-actions';
import { GameStatusBadge } from '../shared/status';
import { When } from '../shared/when';
import { ecosystemLabel } from './game-options';
import { statusActions, useGameStatus } from './game-status-actions';

type Row = GameItem & Record<string, unknown>;

export function GamesTable({ items, onChanged }: { items: GameItem[]; onChanged: () => void }) {
  const { m } = useAdminI18n();
  const { go, busy } = useGameStatus(onChanged);
  const columns: TableColumn<Row>[] = [
    {
      key: 'name', header: 'Game', width: proportional(2, { minWidth: 240 }),
      renderCell: (g) => (
        <HStack gap={3} vAlign="center">
          <GameIcon game={{ slug: g.slug, name: gameName(g), iconUrl: g.icon_url, accentColor: g.accent_color }} px={32} className="size-8" />
          <VStack gap={0.5} className="min-w-0">
            <Link href={`/admin/games/${g.id}`} weight="semibold" maxLines={1}>{gameName(g)}</Link>
            <Text type="supporting" color="secondary" maxLines={1}>{g.developer ?? g.slug}</Text>
          </VStack>
        </HStack>
      ),
    },
    { key: 'ecosystem', header: 'Hệ sinh thái', width: pixel(140), renderCell: (g) => <Text maxLines={1}>{ecosystemLabel(g.ecosystem)}</Text> },
    { key: 'status', header: m.common.status, width: pixel(150), renderCell: (g) => <HStack gap={1}><GameStatusBadge status={g.status} />{g.is_trending && <Badge variant="purple" label="Hot" />}</HStack> },
    { key: 'active_codes', header: 'Còn hạn', width: pixel(96), align: 'end', renderCell: (g) => <Text weight="semibold" hasTabularNumbers>{num(g.active_codes)}</Text> },
    { key: 'pending_codes', header: 'Chờ duyệt', width: pixel(100), align: 'end', renderCell: (g) => Number(g.pending_codes) > 0 ? <Link href="/admin/review" weight="semibold">{num(g.pending_codes)}</Link> : <Text color="secondary" hasTabularNumbers>0</Text> },
    { key: 'locales', header: 'Ngôn ngữ', width: pixel(100), renderCell: (g) => g.locales.length ? <Text>{g.locales.map((l) => l.toUpperCase()).join(' · ')}</Text> : <Badge variant="warning" label="Chưa có" /> },
    { key: 'content_updated_at', header: 'Cập nhật', width: pixel(120), renderCell: (g) => <Text color="secondary"><When iso={g.content_updated_at} /></Text> },
    {
      key: 'actions', header: <VisuallyHidden>{m.common.actions}</VisuallyHidden>, width: pixel(80), align: 'end',
      renderCell: (g) => (
        <RowActions
          label={gameName(g)}
          isDisabled={busy}
          menu={[
            ...statusActions(g.status).map((a) => ({ label: a.label, icon: a.icon, onClick: () => go(g.id, a.to, a.label) })),
            ...(g.status === 'published' ? [{ type: 'divider' as const }, { label: 'Xem trang công khai', icon: ExternalLink, onClick: () => window.open(`/vi/games/${g.slug}`, '_blank', 'noopener') }] : []),
          ]}
        >
          <IconButton label={`Sửa ${gameName(g)}`} tooltip="Sửa" href={`/admin/games/${g.id}`} size="sm" variant="ghost" icon={<Icon icon={PencilLine} />} />
        </RowActions>
      ),
    },
  ];
  return <Table data={items as Row[]} idKey="id" columns={columns} density="compact" dividers="rows" hasHover textOverflow="truncate" />;
}
