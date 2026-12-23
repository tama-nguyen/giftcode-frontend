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
import { LoadError } from '../shared/states';
import { useAdminToast } from '../shared/toast';
import { createGame, setGameStatus, updateGame } from '@/shared/api/admin/games';
import { updateMediaAlt, uploadMedia } from '@/shared/api/admin/media';
import { getTaxonomy } from '@/shared/api/admin/taxonomy';
import { useAction, useAdminQuery } from '../hooks';
import type { GameDetail } from '@/shared/api/contracts/admin';
import { GameBasicsCard } from './game-basics-card';
import { GameContentCard } from './game-content-card';
import { gameBody, removeName, tName } from './game-form-body';
import { LOCALES } from './game-options';
import { GameMediaCard } from './game-media-card';
import { GameSettingsCard } from './game-settings-card';
import { GameTaxonomyCard } from './game-taxonomy-card';

/** One form for a new game and an existing one. Uncontrolled: values are read from the form when it is sent. */
export function GameForm({ game, onSaved, after }: { game?: GameDetail; onSaved: (id: string) => void; /** Groups shown after the form's own, above the save bar (the links of an existing game). */ after?: ReactNode }) {
  const editing = !!game;
  const { data: taxonomy, error: taxonomyError, reload: reloadTaxonomy } = useAdminQuery(['taxonomy'], getTaxonomy);
  const { run, busy } = useAction();
  const toast = useAdminToast();
  const [dirty, setDirty] = useState(false);
  const [problem, setProblem] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // dialogs of the groups below have their own forms; their submit bubbles up to here
    if (e.target !== e.currentTarget || !taxonomy) return;
    const f = new FormData(e.currentTarget);
    const file = f.get('cover');
    const hasFile = file instanceof File && file.size > 0;
    const altVi = String(f.get('altVi') ?? '').trim(), altEn = String(f.get('altEn') ?? '').trim();
    // the cover already there keeps its image; only its texts are saved
    const cover = !hasFile && f.get('removeCover') !== 'on' ? game?.cover : null;
    const altChanged = !!cover && (altVi !== cover.altVi || altEn !== cover.altEn);
    // an emptied name would otherwise be ignored and the old text kept without a word
    const unnamed = LOCALES.find((l) => game?.translations[l.value] && f.get(removeName(l.value)) !== 'on' && !String(f.get(tName('name', l.value)) ?? '').trim());
    const wrong = (hasFile || altChanged) && (!altVi || !altEn) ? 'Ảnh bìa cần mô tả bằng cả hai ngôn ngữ.'
      : unnamed ? `Tên (${unnamed.label}) đang trống. Nhập tên, hoặc đánh dấu Xóa bản dịch ${unnamed.label}.` : '';
    setProblem(wrong);
    if (wrong) { toast.error(wrong); return; }
    let id = game?.id ?? '';
    const ok = await run(async () => {
      const body = gameBody(f, editing, game?.translations);
      if (hasFile) body.coverMediaId = (await uploadMedia(file, altVi, altEn)).id;
      if (cover && altChanged) await updateMediaAlt(cover.mediaId, altVi, altEn);
      if (editing) await updateGame(id, body);
      else id = (await createGame(body)).id;
    }, editing ? 'Đã lưu thay đổi.' : 'Đã tạo game.');
    // the game exists by now, so a refused publish still moves on to its edit page
    if (ok && !editing && f.get('publish') === 'on') await run(() => setGameStatus(id, 'published'), 'Đã đăng game.');
    if (ok) { setDirty(false); onSaved(id); }
  }

  return (
    <form
      onSubmit={submit}
      // groups marked data-own-save (and dialogs outside the form) save themselves
      onChange={(e) => { const t = e.target as Element; if (e.currentTarget.contains(t) && !t.closest('[data-own-save]')) setDirty(true); }}
      aria-label={editing ? 'Sửa game' : 'Thêm game'}>
      <VStack gap={8}>
        {(game?.catalogManaged || problem || taxonomyError) && (
          <VStack gap={3}>
            {game?.catalogManaged && <Banner status="info" title="Game này đang lấy dữ liệu từ danh mục." description="Khi bạn lưu, lệnh nhập danh mục sẽ không ghi đè thay đổi của bạn nữa." />}
            {problem && <Banner status="error" title={problem} />}
            {taxonomyError && <LoadError text={taxonomyError} onRetry={reloadTaxonomy} />}
          </VStack>
        )}
        <PageSections>
          <GameBasicsCard game={game} />
          <GameContentCard game={game} />
          <GameTaxonomyCard game={game} taxonomy={taxonomy} />
          <GameSettingsCard game={game} />
          <GameMediaCard game={game} />
          {after && <div data-own-save>{after}</div>}
        </PageSections>
        <VStack className="sticky bottom-4 z-sticky">
          <Card padding={3} elevation="med">
            <HStack gap={3} vAlign="center" wrap="wrap">
              <StackItem size="fill">{dirty ? <Text weight="medium" role="status">Có thay đổi chưa lưu</Text> : <Text color="secondary">Chưa có thay đổi</Text>}</StackItem>
              {!editing && <FCheck name="publish" label="Đăng ngay (cần ít nhất một ngôn ngữ)" />}
              <Button type="submit" label={editing ? 'Lưu thay đổi' : 'Tạo game'} variant="primary" isLoading={busy} isDisabled={!taxonomy} icon={<Icon icon={Save} />} />
            </HStack>
          </Card>
        </VStack>
      </VStack>
    </form>
  );
}
