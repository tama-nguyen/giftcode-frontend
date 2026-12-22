'use client';

import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useState } from 'react';
import { GameIcon } from '@/features/site/game-icon';
import type { GameDetail } from '@/shared/api/contracts/admin';
import { ExternalLink } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { Panel } from '@/ui/panel';
import { useAdmin } from '../hooks';
import { SettingsSection } from '../shared/page-section';
import { LoadError } from '../shared/states';
import { GameStatusBadge } from '../shared/status';
import { GameForm } from './game-form';
import { GameLinks } from './game-links';
import { GameStatusActions } from './game-status-actions';

/** One game, as the Astryx settings template: the page header, then one group per part of the game, and a save bar that stays in view. */
export function EditGamePage({ id }: { id: string }) {
  const { data: game, error, reload } = useAdmin<GameDetail>(`/games/${id}`);
  const [version, setVersion] = useState(0);
  if (error) return <><PageHeader title="Sửa game" /><LoadError text={error} onRetry={reload} /></>;
  if (!game) return <VStack gap={6} aria-busy="true"><Skeleton width={280} height={32} /><Skeleton height={380} index={1} /></VStack>;
  const name = game.translations.find((t) => t.locale === 'vi')?.name ?? game.translations.find((t) => t.locale === 'en')?.name ?? game.slug;
  const refresh = async () => { await reload(); setVersion((v) => v + 1); };
  return (
    <>
      <HStack gap={4} vAlign="start">
        <GameIcon game={{ slug: game.slug, name, iconUrl: game.icon_url, coverUrl: game.cover?.url, accentColor: game.accent_color }} px={56} className="hidden size-14 sm:grid" />
        <StackItem size="fill">
          <PageHeader
            title={name}
            meta={<><GameStatusBadge status={game.status} /><Text type="code" color="secondary">/{game.slug}</Text></>}
            actions={<>
              {game.status === 'published' && <Button label="Xem trang" href={`/vi/games/${game.slug}`} target="_blank" icon={<Icon icon={ExternalLink} />} />}
              <GameStatusActions id={game.id} status={game.status} onDone={refresh} />
            </>}
          />
        </StackItem>
      </HStack>
      <GameForm
        key={version}
        game={game}
        onSaved={() => void refresh()}
        after={
          <SettingsSection id="game-links" title="Nơi lấy code" description="Trang tin, mạng xã hội hoặc wiki nơi game đăng code. Bấm Đã xem sau khi kiểm tra. Lưu ngay, không cần bấm Lưu thay đổi.">
            <Panel flush><GameLinks gameId={game.id} /></Panel>
          </SettingsSection>
        }
      />
    </>
  );
}
