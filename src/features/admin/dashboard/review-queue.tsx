'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Link } from '@astryxdesign/core/Link';
import { VStack } from '@astryxdesign/core/Stack';
import { Table, proportional, pixel } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import type { ReviewRow } from '@/shared/api/admin/dashboard';
import { Check, CircleCheck, X } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useCodeActions } from '../codes/use-code-actions';
import { useAdminI18n } from '../i18n';
import { RowActions } from '../shared/row-actions';
import { TableSkeleton } from '../shared/states';
import { When } from '../shared/when';

type Row = ReviewRow & Record<string, unknown>;

/** The first codes of the review queue, publish or reject in one click (each asks for a reason). */
export function ReviewQueue({ rows, className, onChanged }: { rows?: ReviewRow[]; className?: string; onChanged: () => void }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const { approve, reject, busy } = useCodeActions(onChanged);
  const items = (rows ?? []).slice(0, 6) as Row[];
  return (
    <Panel id="review" flush className={className} title={d.review} subtitle={d.reviewSub} actions={<Link href="/admin/review">{d.open}</Link>}>
      {!rows ? <TableSkeleton rows={5} /> : !items.length ? (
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
            { key: 'code', header: d.code, width: proportional(1.2, { minWidth: 150 }), renderCell: (c) => <VStack gap={0.5}><Text type="code" weight="semibold" maxLines={1}>{c.code}</Text><Text type="supporting" color="secondary" maxLines={1}>{c.gameName}</Text></VStack> },
            { key: 'rewards', header: d.reward, width: proportional(1.6, { minWidth: 160 }), renderCell: (c) => <Text color="secondary" maxLines={1}>{c.rewards || '—'}</Text> },
            { key: 'discoveredAt', header: d.found, width: pixel(120), renderCell: (c) => <Text color="secondary"><When iso={c.discoveredAt} /></Text> },
            {
              key: 'actions', header: <VisuallyHidden>{m.common.actions}</VisuallyHidden>, width: pixel(88), align: 'end',
              renderCell: (c) => (
                <RowActions label={c.code}>
                  <IconButton label={`${d.approve} ${c.code}`} tooltip={d.approve} size="sm" variant="primary" icon={<Icon icon={Check} />} isDisabled={busy} onClick={() => approve(c)} />
                  <IconButton label={`${d.reject} ${c.code}`} tooltip={d.reject} size="sm" variant="secondary" icon={<Icon icon={X} />} isDisabled={busy} onClick={() => reject(c)} />
                </RowActions>
              ),
            },
          ]}
        />
      )}
    </Panel>
  );
}
