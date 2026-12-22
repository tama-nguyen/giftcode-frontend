'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Link } from '@astryxdesign/core/Link';
import { VStack } from '@astryxdesign/core/Stack';
import { Table, proportional, pixel } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { useMemo } from 'react';
import type { CodeItem, Page } from '@/shared/api/contracts/admin';
import { Check, CircleCheck, X } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useCodeActions } from '../codes/use-code-actions';
import { useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { gameName, useGames } from '../shared/game-select';
import { RowActions } from '../shared/row-actions';
import { TableSkeleton } from '../shared/states';
import { When } from '../shared/when';

/** The newest pending codes, publish or reject in one click (each asks for a reason). */
export function ReviewQueue({ className, onChanged }: { className?: string; onChanged: () => void }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const { data, loading, reload } = useAdmin<Page<CodeItem>>('/giftcodes?status=PENDING&limit=6&offset=0&sort=newest');
  const { games } = useGames();
  const names = useMemo(() => new Map(games.map((g) => [g.slug, gameName(g)])), [games]);
  const { setStatus, busy } = useCodeActions(() => { void reload(); onChanged(); });
  const items = (data?.items ?? []) as (CodeItem & Record<string, unknown>)[];
  return (
    <Panel id="review" flush className={className} title={d.review} subtitle={d.reviewSub} actions={<Link href="/admin/review">{d.open}</Link>}>
      {loading ? <TableSkeleton rows={5} /> : !items.length ? (
        <VStack padding={5}><EmptyState icon={<CircleCheck />} title={d.reviewEmpty} description={d.reviewEmptyHint} isCompact /></VStack>
      ) : (
        <Table
          data={items}
          idKey="id"
          density="compact"
          dividers="rows"
          hasHover
          textOverflow="truncate"
          columns={[
            { key: 'code_raw', header: d.code, width: proportional(1.2, { minWidth: 150 }), renderCell: (c) => <VStack gap={0.5}><Text type="code" weight="semibold" maxLines={1}>{c.code_raw}</Text><Text type="supporting" color="secondary" maxLines={1}>{names.get(c.game_slug) ?? c.game_slug}</Text></VStack> },
            { key: 'rewards', header: d.reward, width: proportional(1.6, { minWidth: 160 }), renderCell: (c) => <Text color="secondary" maxLines={1}>{c.rewards ?? '—'}</Text> },
            { key: 'discovered_at', header: d.found, width: pixel(120), renderCell: (c) => <Text color="secondary"><When iso={c.discovered_at} /></Text> },
            {
              key: 'actions', header: <VisuallyHidden>{m.common.actions}</VisuallyHidden>, width: pixel(88), align: 'end',
              renderCell: (c) => (
                <RowActions label={c.code_raw}>
                  <IconButton label={`${d.approve} ${c.code_raw}`} tooltip={d.approve} size="sm" variant="primary" icon={<Icon icon={Check} />} isDisabled={busy} onClick={() => setStatus([c], 'ANNOUNCED')} />
                  <IconButton label={`${d.reject} ${c.code_raw}`} tooltip={d.reject} size="sm" variant="secondary" icon={<Icon icon={X} />} isDisabled={busy} onClick={() => setStatus([c], 'REJECTED')} />
                </RowActions>
              ),
            },
          ]}
        />
      )}
    </Panel>
  );
}
