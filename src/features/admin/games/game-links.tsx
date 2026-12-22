'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Selector } from '@astryxdesign/core/Selector';
import { Switch } from '@astryxdesign/core/Switch';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState, type FormEvent } from 'react';
import type { CodeLink, LinkKind } from '@/shared/api/contracts/admin';
import { Check, ExternalLink, Link2, Plus, Trash2 } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';
import { admin } from '@/shared/api/admin/client';
import { useAction, useAdmin } from '../hooks';
import { ago, dateTime, LINK_KIND } from '../labels';
import { useConfirm } from '../shared/confirm';
import { LoadError, TableSkeleton } from '../shared/states';

/** "Where to find codes" for one game: open in a new tab, tick "đã xem" after checking, add or remove links. */
export function GameLinks({ gameId, compact }: { gameId: string; compact?: boolean }) {
  const { data, error, loading, reload } = useAdmin<CodeLink[]>(`/games/${gameId}/links`);
  const { run, busy } = useAction();
  const confirm = useConfirm();
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [kind, setKind] = useState<LinkKind>('official');
  const patch = (l: CodeLink, body: object, done?: string) => run(() => admin(`/links/${l.id}`, { method: 'PATCH', body }), done).then((ok) => { if (ok) void reload(); });
  async function remove(l: CodeLink) {
    if ((await confirm({ title: `Xóa link "${l.label}"?`, confirm: 'Xóa', danger: true })).ok) await run(() => admin(`/links/${l.id}`, { method: 'DELETE' }), 'Đã xóa link.').then((ok) => { if (ok) void reload(); });
  }
  async function add(e: FormEvent) {
    e.preventDefault();
    if (await run(() => admin(`/games/${gameId}/links`, { method: 'POST', body: { label: label.trim(), url: url.trim(), kind } }), 'Đã thêm link.')) { setLabel(''); setUrl(''); void reload(); }
  }
  const links = data ?? [];
  return (
    <div>
      {error ? <div className="p-4"><LoadError text={error} onRetry={reload} /></div> : loading ? <TableSkeleton rows={3} /> : !links.length ? (
        <div className="py-8"><EmptyState icon={<Link2 />} title="Chưa có link nào" description="Thêm trang tin, Discord hoặc wiki nơi game đăng code để lần sau mở nhanh." isCompact /></div>
      ) : (
        <ul className="divide-y divide-border border-t border-border" aria-label="Danh sách link">
          {links.map((l) => (
            <li key={l.id} className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3', !l.enabled && 'opacity-60')}>
              <div className="min-w-0 flex-1 basis-48">
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1.5 text-body font-medium text-fg hover:text-fg-brand hover:underline">
                  <span className="truncate">{l.label}</span><ExternalLink className="size-3.5 shrink-0 text-fg-subtle" aria-hidden /><span className="sr-only">(mở tab mới)</span>
                </a>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-meta text-fg-muted">
                  <Badge variant="neutral" label={LINK_KIND[l.kind]} />
                  <span title={l.last_checked_at ? dateTime(l.last_checked_at) : undefined}>{l.last_checked_at ? `Đã xem ${ago(l.last_checked_at)}` : 'Chưa xem lần nào'}</span>
                </p>
              </div>
              <Button label="Đã xem" size="sm" icon={<Check className="size-4" aria-hidden />} isDisabled={busy} onClick={() => patch(l, { markChecked: true }, 'Đã ghi nhận lần xem.')} />
              {!compact && <Switch label={`Bật link ${l.label}`} isLabelHidden value={l.enabled} isDisabled={busy} onChange={() => patch(l, { enabled: !l.enabled })} />}
              {!compact && <IconButton label={`Xóa link ${l.label}`} size="sm" variant="ghost" icon={<Trash2 className="size-4" aria-hidden />} isDisabled={busy} onClick={() => remove(l)} />}
            </li>
          ))}
        </ul>
      )}
      {!compact && (
        <form onSubmit={add} className="grid gap-3 border-t border-border bg-surface-sunken px-5 py-4 sm:grid-cols-[1fr_1.4fr_11rem_auto] sm:items-end">
          <TextInput label="Nhãn" value={label} onChange={setLabel} placeholder="Bài code trên HoYoLAB" isRequired />
          <TextInput label="Đường dẫn" type="url" value={url} onChange={setUrl} placeholder="https://" isRequired />
          <Selector label="Loại" options={(Object.keys(LINK_KIND) as LinkKind[]).map((k) => ({ value: k, label: LINK_KIND[k] }))} value={kind} onChange={(v) => setKind(v as LinkKind)} />
          <Button label="Thêm link" type="submit" variant="primary" icon={<Plus className="size-4" aria-hidden />} isDisabled={busy || !label.trim() || !/^https:\/\//.test(url.trim())} />
        </form>
      )}
    </div>
  );
}
