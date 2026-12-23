'use client';

import { Button } from '@astryxdesign/core/Button';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import type { AdsOverview, GameItem } from '@/shared/api/contracts/admin';
import { Plus, Trash2 } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { createAffiliate, createSponsored, type PartnerKind } from '@/shared/api/admin/ads';
import { useAction } from '../hooks';
import { FormDialog, Wide } from '../shared/form-dialog';
import { GameSelect, gameName } from '../shared/game-select';
import { SettingsSection } from '../shared/page-section';
import { RowActions } from '../shared/row-actions';
import { endsBeforeStart, toSchedule, type ScheduleDraft } from './schedule';
import { ScheduleBadge } from './schedule-badge';
import { ScheduleFields } from './schedule-fields';

type Kind = PartnerKind;
type Row = { id: string; label: string; enabled: boolean; game?: string; url?: string; startsAt: string | null; endsAt: string | null };

const TEXT: Record<Kind, { title: string; subtitle: string; empty: string; add: string }> = {
  sponsored: { title: 'Game tài trợ', subtitle: 'Game được đẩy lên đầu danh sách, luôn có nhãn tài trợ.', empty: 'Chưa có game tài trợ.', add: 'Thêm game tài trợ' },
  affiliates: { title: 'Link tiếp thị liên kết', subtitle: 'Link mua hàng có nhãn, mở với rel="sponsored nofollow".', empty: 'Chưa có link nào.', add: 'Thêm link' },
};

/** Sponsored games and affiliate links share one layout: a list with on/off and a menu, and an add dialog. */
export function PartnerCard({ kind, d, games, busy, onToggle, onDelete, onAdded }: { kind: Kind; d: AdsOverview; games: GameItem[]; busy: boolean; onToggle: (kind: Kind, id: string, enabled: boolean) => void; onDelete: (kind: Kind, id: string, label: string) => void; onAdded: () => void }) {
  const [adding, setAdding] = useState(false);
  const name = (id: string | null) => { const g = games.find((x) => x.id === id); return g ? gameName(g) : undefined; };
  const rows: Row[] = kind === 'sponsored'
    ? d.sponsored.map((s) => ({ id: s.id, label: s.label, enabled: s.enabled, game: name(s.gameId) ?? s.slug, startsAt: s.startsAt, endsAt: s.endsAt }))
    : d.affiliates.map((a) => ({ id: a.id, label: a.label, enabled: a.enabled, url: a.url, game: name(a.gameId), startsAt: a.startsAt, endsAt: a.endsAt }));
  return (
    <SettingsSection id={`ads-${kind}`} title={TEXT[kind].title} description={TEXT[kind].subtitle} actions={<Button label={TEXT[kind].add} size="sm" icon={<Icon icon={Plus} />} onClick={() => setAdding(true)} />}>
      <Panel flush>
        {!rows.length ? <VStack padding={5}><Text color="secondary">{TEXT[kind].empty}</Text></VStack> : (
          <List density="compact" hasDividers>
            {rows.map((r) => (
              <ListItem
                key={r.id}
                label={kind === 'sponsored' ? r.game : r.label}
                description={
                  <VStack gap={1}>
                    {kind === 'sponsored' ? <Text type="supporting" color="secondary">{`Nhãn: ${r.label}`}</Text> : <HStack gap={1} wrap="wrap"><Text type="supporting" color="secondary">{r.game ?? 'Mọi game'} ·</Text><Link href={r.url} target="_blank" type="supporting">{r.url}</Link></HStack>}
                    <ScheduleBadge startsAt={r.startsAt} endsAt={r.endsAt} />
                  </VStack>
                }
                endContent={<HStack gap={2} vAlign="center"><Switch label={`Bật ${r.label}`} isLabelHidden size="sm" value={r.enabled} isDisabled={busy} onChange={() => onToggle(kind, r.id, !r.enabled)} /><RowActions label={r.label} isDisabled={busy} menu={[{ label: 'Xóa', icon: Trash2, variant: 'destructive' as const, onClick: () => onDelete(kind, r.id, r.label) }]} /></HStack>}
              />
            ))}
          </List>
        )}
      </Panel>
      {adding && <PartnerDialog kind={kind} games={games} onClose={() => setAdding(false)} onDone={() => { setAdding(false); onAdded(); }} />}
    </SettingsSection>
  );
}

function PartnerDialog({ kind, games, onClose, onDone }: { kind: Kind; games: GameItem[]; onClose: () => void; onDone: () => void }) {
  const [gameId, setGameId] = useState('');
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [schedule, setSchedule] = useState<ScheduleDraft>({});
  const { run, busy } = useAction();
  const canAdd = !endsBeforeStart(schedule) && (kind === 'sponsored' ? !!gameId : !!label.trim() && /^https:\/\//.test(url.trim()));
  async function submit() {
    const create = () => (kind === 'sponsored'
      ? createSponsored({ gameId, label: label.trim() || 'Sponsored', enabled, ...toSchedule(schedule) })
      : createAffiliate({ gameId: gameId || null, label: label.trim(), url: url.trim(), enabled, ...toSchedule(schedule) }));
    if (await run(create, 'Đã thêm.')) onDone();
  }
  return (
    <FormDialog title={TEXT[kind].add} subtitle={TEXT[kind].subtitle} onClose={onClose} onSubmit={submit} submitLabel="Thêm" busy={busy} canSubmit={canAdd}>
      <GameSelect games={games} value={gameId} onChange={setGameId} anyLabel={kind === 'affiliates' ? 'Mọi game' : undefined} />
      <TextInput label="Nhãn" value={label} onChange={setLabel} placeholder={kind === 'sponsored' ? 'Tài trợ' : 'Nạp thẻ giảm 10%'} />
      {kind === 'affiliates' && <Wide><TextInput label="Đường dẫn" type="url" value={url} onChange={setUrl} placeholder="https://" /></Wide>}
      <ScheduleFields value={schedule} onChange={setSchedule} />
      <Wide><CheckboxInput label="Bật ngay" value={enabled} onChange={setEnabled} /></Wide>
    </FormDialog>
  );
}
