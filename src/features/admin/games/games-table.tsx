'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { IconButton } from '@astryxdesign/core/IconButton';
import { pixel, proportional, Table, type TableColumn } from '@astryxdesign/core/Table';
import Link from 'next/link';
import { GameIcon } from '@/features/site/game-icon';
import type { GameItem } from '@/shared/api/contracts/admin';
import { Ellipsis, ExternalLink, PencilLine } from '@/ui/icons/lucide';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';
import { gameName } from '../shared/game-select';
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
        <Link href={`/admin/games/${g.id}`} className="group flex min-w-0 items-center gap-3 py-0.5">
          <GameIcon game={{ slug: g.slug, name: gameName(g), iconUrl: g.icon_url, accentColor: g.accent_color }} px={32} className="size-8" />
          <span className="min-w-0"><span className="block truncate font-medium text-fg group-hover:text-fg-brand group-hover:underline" title={gameName(g)}>{gameName(g)}</span><span className="block truncate text-meta text-fg-muted">{g.developer ?? g.slug}</span></span>
        </Link>
      ),
    },
    { key: 'ecosystem', header: 'Hệ sinh thái', width: pixel(140), renderCell: (g) => ecosystemLabel(g.ecosystem) },
    { key: 'status', header: m.common.status, width: pixel(150), renderCell: (g) => <div className="flex gap-1"><GameStatusBadge status={g.status} />{g.is_trending && <Badge variant="purple" label="Hot" />}</div> },
    { key: 'active_codes', header: 'Code còn hạn', width: pixel(116), align: 'end', renderCell: (g) => <span className="font-semibold tabular-nums">{num(g.active_codes)}</span> },
    { key: 'pending_codes', header: 'Chờ duyệt', width: pixel(100), align: 'end', renderCell: (g) => Number(g.pending_codes) > 0 ? <Link href="/admin/review" className="font-semibold tabular-nums text-warning hover:underline">{num(g.pending_codes)}</Link> : <span className="tabular-nums text-fg-subtle">0</span> },
    { key: 'locales', header: 'Ngôn ngữ', width: pixel(100), renderCell: (g) => g.locales.length ? <span className="uppercase">{g.locales.join(' · ')}</span> : <span className="text-danger">Chưa có</span> },
    { key: 'content_updated_at', header: 'Cập nhật', width: pixel(120), renderCell: (g) => <span className="text-fg-muted"><When iso={g.content_updated_at} /></span> },
    {
      key: 'actions', header: <span className="sr-only">{m.common.actions}</span>, width: pixel(92), align: 'end',
      renderCell: (g) => (
        <div className="flex justify-end gap-1">
          <IconButton label={`Sửa ${gameName(g)}`} href={`/admin/games/${g.id}`} size="sm" variant="ghost" icon={<PencilLine className="size-4" aria-hidden />} />
          <DropdownMenu
            alignment="end" hasChevron={false}
            button={{ label: `Thao tác với ${gameName(g)}`, variant: 'ghost', size: 'sm', isIconOnly: true, isDisabled: busy, icon: <Ellipsis className="size-4" aria-hidden /> }}
            items={[
              ...statusActions(g.status).map((a) => ({ label: a.label, icon: <a.icon className="size-4" aria-hidden />, onClick: () => go(g.id, a.to, a.label) })),
              ...(g.status === 'published' ? [{ type: 'divider' as const }, { label: 'Xem trang công khai', icon: <ExternalLink className="size-4" aria-hidden />, onClick: () => window.open(`/vi/games/${g.slug}`, '_blank', 'noopener') }] : []),
            ]}
          />
        </div>
      ),
    },
  ];
  return <Table data={items as Row[]} idKey="id" columns={columns} density="compact" dividers="rows" hasHover isStriped textOverflow="truncate" />;
}
