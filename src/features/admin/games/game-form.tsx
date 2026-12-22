'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { useState, type FormEvent } from 'react';
import { Save } from '@/ui/icons/lucide';
import { FCheck } from '../shared/fields';
import { useAdminToast } from '../shared/toast';
import { admin, adminUpload } from '@/shared/api/admin/client';
import { useAction, useAdmin } from '../hooks';
import type { GameDetail, Taxonomy } from '@/shared/api/contracts/admin';
import { GameBasicsCard } from './game-basics-card';
import { GameContentCard } from './game-content-card';
import { gameBody } from './game-form-body';
import { GameMediaCard } from './game-media-card';
import { GameSettingsCard } from './game-settings-card';
import { GameTaxonomyCard } from './game-taxonomy-card';

/** One form for a new game and an existing one. Uncontrolled: values are read from the form when it is sent. */
export function GameForm({ game, onSaved }: { game?: GameDetail; onSaved: (id: string) => void }) {
  const editing = !!game;
  const { data: taxonomy } = useAdmin<Taxonomy>('/taxonomy');
  const { run, busy } = useAction();
  const toast = useAdminToast();
  const [dirty, setDirty] = useState(false);
  const [problem, setProblem] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const file = f.get('cover');
    const hasFile = file instanceof File && file.size > 0;
    const altVi = String(f.get('altVi') ?? '').trim(), altEn = String(f.get('altEn') ?? '').trim();
    if (hasFile && (!altVi || !altEn)) { setProblem('Ảnh bìa cần mô tả bằng cả hai ngôn ngữ.'); toast.error('Ảnh bìa cần mô tả bằng cả hai ngôn ngữ.'); return; }
    setProblem('');
    let id = game?.id ?? '';
    const ok = await run(async () => {
      const body = gameBody(f, editing);
      if (hasFile) {
        const up = new FormData();
        up.set('file', file); up.set('altVi', altVi); up.set('altEn', altEn);
        body['coverMediaId'] = (await adminUpload<{ id: string }>('/media', up)).id;
      }
      if (editing) await admin(`/games/${id}`, { method: 'PATCH', body });
      else {
        id = (await admin<{ id: string }>('/games', { method: 'POST', body })).id;
        if (f.get('publish') === 'on') await admin(`/games/${id}/status`, { method: 'POST', body: { status: 'published' } });
      }
    }, editing ? 'Đã lưu thay đổi.' : 'Đã tạo game.');
    if (ok) { setDirty(false); onSaved(id); }
  }

  return (
    <form onSubmit={submit} onChange={() => setDirty(true)} aria-label={editing ? 'Sửa game' : 'Thêm game'}>
      {game?.catalog_managed && <div className="mb-4"><Banner status="info" title="Game này đang lấy dữ liệu từ danh mục." description="Khi bạn lưu, lệnh nhập danh mục sẽ không ghi đè thay đổi của bạn nữa." /></div>}
      {problem && <div role="alert" className="mb-4"><Banner status="error" title={problem} /></div>}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,24rem)] 2xl:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <GameBasicsCard game={game} />
          <GameContentCard game={game} />
          <GameTaxonomyCard game={game} taxonomy={taxonomy} />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <GameSettingsCard game={game} />
          <GameMediaCard game={game} />
        </div>
      </div>
      <div className="sticky bottom-0 z-sticky -mx-4 mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6 xl:-mx-8 xl:px-8">
        {dirty && <p className="mr-auto text-small font-medium text-warning" role="status">Có thay đổi chưa lưu</p>}
        {!editing && <FCheck name="publish" label="Đăng ngay (cần ít nhất một ngôn ngữ)" />}
        <Button type="submit" label={editing ? 'Lưu thay đổi' : 'Tạo game'} variant="primary" isLoading={busy} icon={<Save className="size-4" aria-hidden />} />
      </div>
    </form>
  );
}
