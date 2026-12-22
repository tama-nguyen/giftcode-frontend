'use client';

import { Button } from '@astryxdesign/core/Button';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { CODE_STATUSES } from '@/shared/api/contracts/admin';
import { Download, Plus, Search, Ticket } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAdminI18n } from '../i18n';
import { CODE_STATUS } from '../labels';
import { GameSelect, useGames } from '../shared/game-select';
import { useMe } from '../shell/admin-shell';
import { CodeList } from './code-list';
import { NewCodeDialog } from './new-code-dialog';

const ALL = 'all';

export function CodesPage() {
  const { owner } = useMe();
  const { m } = useAdminI18n();
  const { games } = useGames();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [term, setTerm] = useState(params.get('q') ?? '');
  const [status, setStatus] = useState(ALL);
  const [gameId, setGameId] = useState('');
  const [sort, setSort] = useState('newest');
  const [review, setReview] = useState(false);
  const [creating, setCreating] = useState(false);
  const [version, setVersion] = useState(0);
  // the top bar search lands here with ?q=
  const fromUrl = params.get('q') ?? '';
  const [seenUrl, setSeenUrl] = useState(fromUrl);
  if (seenUrl !== fromUrl) { setSeenUrl(fromUrl); setQ(fromUrl); setTerm(fromUrl); }
  const query = new URLSearchParams({ sort, ...(term && { q: term }), ...(status !== ALL && { status }), ...(gameId && { gameId }), ...(review && { needsReview: 'true' }) }).toString();
  const search = (e?: FormEvent) => { e?.preventDefault(); setTerm(q.trim()); };
  return (
    <>
      <PageHeader
        title="Code"
        description="Tìm, sửa và đổi trạng thái code của mọi game."
        actions={<>{owner && <Button label="Xuất CSV" href="/admin-api/export/giftcodes.csv" icon={<Download className="size-4" aria-hidden />} />}<Button label="Thêm code" variant="primary" icon={<Plus className="size-4" aria-hidden />} onClick={() => setCreating(true)} /></>}
      />
      <CodeList
        query={query}
        games={games}
        version={version}
        empty={{ icon: <Ticket />, title: m.common.noResults, description: 'Thử bỏ bớt bộ lọc, hoặc thêm code mới.' }}
        toolbar={
          <form onSubmit={search} role="search" className="flex w-full flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1"><TextInput label="Tìm kiếm" type="search" value={q} onChange={(v) => { setQ(v); if (!v) setTerm(''); }} placeholder="Code hoặc tên game" startIcon={Search} size="sm" /></div>
            <div className="w-full sm:w-52"><GameSelect games={games} value={gameId} onChange={setGameId} anyLabel={m.common.allGames} /></div>
            <div className="w-[calc(50%-0.375rem)] sm:w-44"><Selector label={m.common.status} size="sm" options={[{ value: ALL, label: m.common.allStatuses }, ...CODE_STATUSES.map((s) => ({ value: s, label: CODE_STATUS[s].text }))]} value={status} onChange={setStatus} /></div>
            <div className="w-[calc(50%-0.375rem)] sm:w-44"><Selector label="Sắp xếp" size="sm" options={[{ value: 'newest', label: 'Mới nhất' }, { value: 'expiring', label: 'Sắp hết hạn' }, { value: 'review', label: 'Cần xem lại trước' }]} value={sort} onChange={setSort} /></div>
            <div className="pb-2"><CheckboxInput label="Cần xem lại" value={review} onChange={setReview} /></div>
            <Button label="Tìm" type="submit" size="sm" />
          </form>
        }
      />
      {creating && <NewCodeDialog games={games} onClose={() => setCreating(false)} onDone={() => { setCreating(false); setVersion((v) => v + 1); }} />}
    </>
  );
}
