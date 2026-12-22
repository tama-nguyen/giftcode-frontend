'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Icon } from '@astryxdesign/core/Icon';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import type { ReactNode } from 'react';
import { useState, type FormEvent } from 'react';
import { Save } from '@/ui/icons/lucide';
import { FCheck } from '../shared/fields';
import { PageSections } from '../shared/page-section';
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
export function GameForm({ game, onSaved, after }: { game?: GameDetail; onSaved: (id: string) => void; /** Groups shown after the form's own, above the save bar (the links of an existing game). */ after?: ReactNode }) {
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
      <VStack gap={8}>
        {(game?.catalog_managed || problem) && (
          <VStack gap={3}>
            {game?.catalog_managed && <Banner status="info" title="Game này đang lấy dữ liệu từ danh mục." description="Khi bạn lưu, lệnh nhập danh mục sẽ không ghi đè thay đổi của bạn nữa." />}
            {problem && <Banner status="error" title={problem} />}
          </VStack>
        )}
        <PageSections>
          <GameBasicsCard game={game} />
          <GameContentCard game={game} />
          <GameTaxonomyCard game={game} taxonomy={taxonomy} />
          <GameSettingsCard game={game} />
          <GameMediaCard game={game} />
          {after}
        </PageSections>
        <VStack className="sticky bottom-4 z-sticky">
          <Card padding={3} elevation="med">
            <HStack gap={3} vAlign="center" wrap="wrap">
              <StackItem size="fill">{dirty ? <Text weight="medium" role="status">Có thay đổi chưa lưu</Text> : <Text color="secondary">Chưa có thay đổi</Text>}</StackItem>
              {!editing && <FCheck name="publish" label="Đăng ngay (cần ít nhất một ngôn ngữ)" />}
              <Button type="submit" label={editing ? 'Lưu thay đổi' : 'Tạo game'} variant="primary" isLoading={busy} icon={<Icon icon={Save} />} />
            </HStack>
          </Card>
        </VStack>
      </VStack>
    </form>
  );
}
