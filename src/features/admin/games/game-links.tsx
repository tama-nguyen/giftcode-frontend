'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { Selector } from '@astryxdesign/core/Selector';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { CodeLink, LinkKind } from '@/shared/api/contracts/admin';
import { Check, Link2, PencilLine, Plus, Trash2 } from '@/ui/icons/lucide';
import { addLink, deleteLink, listLinks, markLinkChecked, updateLink } from '@/shared/api/admin/links';
import { useAction, useAdminQuery } from '../hooks';
import { ago, LINK_KIND } from '../labels';
import { useConfirm } from '../shared/confirm';
import { FormDialog, Wide } from '../shared/form-dialog';
import { RowActions } from '../shared/row-actions';
import { LoadError, TableSkeleton } from '../shared/states';

/**
 * "Where to find codes" for one game, as a List: open in a new tab, tick "Đã xem" after checking,
 * switch off in place, edit or delete in the row menu, add with a dialog. `compact` keeps only open and "Đã xem".
 */
export function GameLinks({ gameId, compact }: { gameId: string; compact?: boolean }) {
  const { data, error, loading, reload } = useAdminQuery(['links', gameId], () => listLinks(gameId));
  const { run, busy } = useAction();
  const confirm = useConfirm();
  /** `true` adds a new link, a link edits it. */
  const [editing, setEditing] = useState<CodeLink | true | null>(null);
  const act = (fn: () => Promise<unknown>, done?: string) => run(fn, done).then((ok) => { if (ok) void reload(); });
  async function remove(l: CodeLink) {
    if ((await confirm({ title: `Xóa link "${l.label}"?`, confirm: 'Xóa', danger: true })).ok) await act(() => deleteLink(gameId, l.id), 'Đã xóa link.');
  }
  const links = data ?? [];
  const add = !compact && <Button label="Thêm link" size="sm" icon={<Icon icon={Plus} />} onClick={() => setEditing(true)} />;
  return (
    <VStack>
      {error ? <VStack padding={4}><LoadError text={error} onRetry={reload} /></VStack> : loading ? <TableSkeleton rows={3} /> : !links.length ? (
        <VStack padding={5}><EmptyState icon={<Link2 />} title="Chưa có link nào" description="Thêm trang tin, Discord hoặc wiki nơi game đăng code để lần sau mở nhanh." actions={add || undefined} isCompact /></VStack>
      ) : (
        <List density="compact" hasDividers aria-label="Danh sách link">
          {links.map((l) => (
            <ListItem
              key={l.id}
              label={<Link href={l.url} target="_blank" weight="semibold">{l.label}</Link>}
              description={<HStack gap={2} vAlign="center" wrap="wrap"><Badge variant="neutral" label={LINK_KIND[l.kind]} /><Text type="supporting" color="secondary">{l.lastCheckedAt ? `Đã xem ${ago(l.lastCheckedAt)}` : 'Chưa xem lần nào'}{l.enabled ? '' : ' · đang tắt'}</Text></HStack>}
              endContent={
                <HStack gap={2} vAlign="center">
                  <Button label="Đã xem" size="sm" icon={<Icon icon={Check} />} isDisabled={busy} onClick={() => act(() => markLinkChecked(gameId, l.id), 'Đã ghi nhận lần xem.')} />
                  {!compact && <Switch label={`Bật link ${l.label}`} isLabelHidden size="sm" value={l.enabled} isDisabled={busy} onChange={() => act(() => updateLink(gameId, l.id, { enabled: !l.enabled }))} />}
                  {!compact && <RowActions label={l.label} isDisabled={busy} menu={[{ label: 'Sửa link', icon: PencilLine, onClick: () => setEditing(l) }, { label: 'Xóa link', icon: Trash2, variant: 'destructive' as const, onClick: () => remove(l) }]} />}
                </HStack>
              }
            />
          ))}
        </List>
      )}
      {add && links.length > 0 && <HStack paddingInline={4} paddingBlock={3}>{add}</HStack>}
      {/* in a portal: this list sits inside the game form, and a form cannot nest another */}
      {editing && createPortal(<LinkDialog gameId={gameId} link={editing === true ? undefined : editing} nextSort={links.length} onClose={() => setEditing(null)} onDone={() => { setEditing(null); void reload(); }} />, document.body)}
    </VStack>
  );
}

function LinkDialog({ gameId, link, nextSort, onClose, onDone }: { gameId: string; link?: CodeLink; nextSort: number; onClose: () => void; onDone: () => void }) {
  const [label, setLabel] = useState(link?.label ?? '');
  const [url, setUrl] = useState(link?.url ?? '');
  const [kind, setKind] = useState<LinkKind>(link?.kind ?? 'official');
  const { run, busy } = useAction();
  const submit = async () => {
    const input = { label: label.trim(), url: url.trim(), kind };
    // only what changed: the API answers 500 when `kind` is patched, so an untouched kind stays out
    const changes = link && { ...(input.label !== link.label && { label: input.label }), ...(input.url !== link.url && { url: input.url }), ...(input.kind !== link.kind && { kind: input.kind }) };
    if (await run(() => (link ? updateLink(gameId, link.id, changes!) : addLink(gameId, { ...input, sort: nextSort })), link ? 'Đã lưu link.' : 'Đã thêm link.')) onDone();
  };
  return (
    <FormDialog title={link ? 'Sửa link' : 'Thêm link'} subtitle="Trang tin, mạng xã hội hoặc wiki nơi game đăng code." onClose={onClose} onSubmit={submit} submitLabel={link ? 'Lưu link' : 'Thêm link'} busy={busy} canSubmit={!!label.trim() && /^https:\/\//.test(url.trim())}>
      <TextInput label="Nhãn" value={label} onChange={setLabel} placeholder="Bài code trên HoYoLAB" isRequired />
      <Selector label="Loại" options={(Object.keys(LINK_KIND) as LinkKind[]).map((k) => ({ value: k, label: LINK_KIND[k] }))} value={kind} onChange={(v) => setKind(v as LinkKind)} />
      <Wide><TextInput label="Đường dẫn" type="url" value={url} onChange={setUrl} placeholder="https://" isRequired /></Wide>
    </FormDialog>
  );
}
