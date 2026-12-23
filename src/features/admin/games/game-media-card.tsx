'use client';

import { Card } from '@astryxdesign/core/Card';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useState } from 'react';
import type { GameDetail } from '@/shared/api/contracts/admin';
import { Panel } from '@/ui/panel';
import { FArea, FCheck, FText } from '../shared/fields';
import { SettingsSection } from '../shared/page-section';
import { STORE_FIELDS } from './game-options';

/** Icon link, cover upload and store ids. The cover is uploaded first, then its id is saved with the game. */
export function GameMediaCard({ game }: { game?: GameDetail }) {
  const [icon, setIcon] = useState(game?.iconUrl ?? '');
  const store = game?.store;
  const validIcon = /^https:\/\/\S+$/.test(icon.trim());
  return (
    <SettingsSection id="game-media" title="Ảnh và cửa hàng" description="Icon, ảnh bìa ở đầu trang game và mã game trên các cửa hàng.">
      <Panel>
        <HStack gap={3} vAlign="end">
          <StackItem size="fill"><FText label="Link icon" name="iconUrl" type="url" description="Ảnh vuông, https." placeholder="https://" defaultValue={game?.iconUrl ?? ''} onValue={setIcon} /></StackItem>
          <Card padding={0} width={56} height={56}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {validIcon && <img src={icon.trim()} alt="Xem trước icon" width={56} height={56} referrerPolicy="no-referrer" className="size-14 object-cover" />}
          </Card>
        </HStack>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <VStack gap={3}>
            <Text type="label" weight="semibold">Ảnh bìa</Text>
            {game?.cover?.url && (
              <Card padding={0}>
                {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded cover from the API's media host */}
                <img src={game.cover.url} alt={game.cover.altVi} className="aspect-video w-full object-cover" />
              </Card>
            )}
            {game?.cover && <FCheck name="removeCover" label="Gỡ ảnh bìa khỏi game" />}
            {/* Native file input: it has to be part of the FormData the form uploads. */}
            <VStack as="label" gap={1}>
              <Text weight="medium">Chọn ảnh bìa</Text>
              <input name="cover" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="w-full" />
              <Text type="supporting" color="secondary">PNG, JPEG, WebP hoặc GIF, tối đa 5 MB. Ảnh ngang 16:9 đẹp nhất.</Text>
            </VStack>
          </VStack>
          <VStack gap={4}>
            <FText label="Mô tả ảnh (Tiếng Việt)" name="altVi" description={game?.cover ? 'Sửa rồi bấm Lưu thay đổi để cập nhật mô tả của ảnh đang dùng.' : 'Mô tả được lưu cùng ảnh mới tải lên.'} defaultValue={game?.cover?.altVi ?? ''} />
            <FText label="Mô tả ảnh (English)" name="altEn" defaultValue={game?.cover?.altEn ?? ''} />
          </VStack>
        </div>
        <FText label="Link banner" name="bannerUrl" type="url" description="Ảnh ngang, https." placeholder="https://" defaultValue={game?.bannerUrl ?? ''} />
        <FArea label="Ảnh chụp màn hình" name="screenshots" description="Mỗi dòng một link https, tối đa 12 ảnh." placeholder="https://" defaultValue={(game?.screenshots ?? []).join('\n')} />
        <div className="grid gap-4 sm:grid-cols-2">
          {STORE_FIELDS.map((s) => <FText key={s.key} label={s.label} name={`store_${s.key}`} placeholder={s.placeholder} defaultValue={store?.[s.key] ?? ''} />)}
        </div>
      </Panel>
    </SettingsSection>
  );
}
