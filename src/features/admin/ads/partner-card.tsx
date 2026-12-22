'use client';

import { Button } from '@astryxdesign/core/Button';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Switch } from '@astryxdesign/core/Switch';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState, type FormEvent } from 'react';
import type { AdsOverview, GameItem } from '@/shared/api/contracts/admin';
import { ExternalLink, Plus, Trash2 } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { admin } from '@/shared/api/admin/client';
import { useAction } from '../hooks';
import { GameSelect, gameName } from '../shared/game-select';

type Kind = 'sponsored' | 'affiliates';
type Row = { id: string; label: string; enabled: boolean; game?: string; url?: string };

const TEXT: Record<Kind, { title: string; subtitle: string; empty: string }> = {
  sponsored: { title: 'Game tài trợ', subtitle: 'Game được đẩy lên đầu danh sách, luôn có nhãn tài trợ.', empty: 'Chưa có game tài trợ.' },
  affiliates: { title: 'Link tiếp thị liên kết', subtitle: 'Link mua hàng có nhãn, mở với rel="sponsored nofollow".', empty: 'Chưa có link nào.' },
};

/** Sponsored games and affiliate links share one layout: a list with on/off and delete, and a short add form. */
export function PartnerCard({ kind, d, games, busy, onToggle, onDelete, onAdded }: { kind: Kind; d: AdsOverview; games: GameItem[]; busy: boolean; onToggle: (kind: Kind, id: string, enabled: boolean) => void; onDelete: (kind: Kind, id: string, label: string) => void; onAdded: () => void }) {
  const [gameId, setGameId] = useState('');
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [enabled, setEnabled] = useState(false);
  const { run, busy: adding } = useAction();
  const name = (id: string | null) => { const g = games.find((x) => x.id === String(id)); return g ? gameName(g) : undefined; };
  const rows: Row[] = kind === 'sponsored'
    ? d.sponsored.map((s) => ({ id: s.id, label: s.label, enabled: s.enabled, game: name(s.game_id) ?? s.slug }))
    : d.affiliates.map((a) => ({ id: a.id, label: a.label, enabled: a.enabled, url: a.url, game: name(a.game_id) }));
  async function add(e: FormEvent) {
    e.preventDefault();
    const body = kind === 'sponsored' ? { gameId, label: label.trim() || 'Sponsored', enabled } : { gameId: gameId || null, label: label.trim(), url: url.trim(), enabled };
    if (await run(() => admin(`/ads/${kind}`, { method: 'POST', body }), 'Đã thêm.')) { setLabel(''); setUrl(''); onAdded(); }
  }
  const canAdd = kind === 'sponsored' ? !!gameId : !!label.trim() && /^https:\/\//.test(url.trim());
  return (
    <Panel id={`ads-${kind}`} title={TEXT[kind].title} subtitle={TEXT[kind].subtitle}>
      {!rows.length ? <p className="border-t border-border px-5 py-4 text-body text-fg-muted">{TEXT[kind].empty}</p> : (
        <ul className="divide-y divide-border border-t border-border">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center gap-3 px-5 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-body font-medium">{kind === 'sponsored' ? r.game : r.label}</p>
                <p className="truncate text-meta text-fg-muted">{kind === 'sponsored' ? `Nhãn: ${r.label}` : <>{r.game ? `${r.game} · ` : ''}<a href={r.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{r.url}<ExternalLink className="ml-1 inline size-3" aria-hidden /></a></>}</p>
              </div>
              <Switch label={`Bật ${r.label}`} isLabelHidden size="sm" value={r.enabled} isDisabled={busy} onChange={() => onToggle(kind, r.id, !r.enabled)} />
              <IconButton label={`Xóa ${r.label}`} size="sm" variant="ghost" icon={<Trash2 className="size-4" aria-hidden />} isDisabled={busy} onClick={() => onDelete(kind, r.id, r.label)} />
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className="grid gap-3 border-t border-border bg-surface-sunken px-5 py-4 sm:grid-cols-2">
        <GameSelect games={games} value={gameId} onChange={setGameId} anyLabel={kind === 'affiliates' ? 'Mọi game' : undefined} />
        <TextInput label="Nhãn" value={label} onChange={setLabel} placeholder={kind === 'sponsored' ? 'Tài trợ' : 'Nạp thẻ giảm 10%'} />
        {kind === 'affiliates' && <div className="sm:col-span-2"><TextInput label="Đường dẫn" type="url" value={url} onChange={setUrl} placeholder="https://" /></div>}
        <div className="flex items-center justify-between gap-3 sm:col-span-2"><CheckboxInput label="Bật ngay" value={enabled} onChange={setEnabled} /><Button label="Thêm" type="submit" size="sm" variant="primary" icon={<Plus className="size-4" aria-hidden />} isDisabled={adding || !canAdd} /></div>
      </form>
    </Panel>
  );
}
