'use client';

import { Button } from '@astryxdesign/core/Button';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { useState } from 'react';
import { GameIcon } from '@/features/site/game-icon';
import type { GameDetail } from '@/shared/api/contracts/admin';
import { ExternalLink } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { Panel } from '@/ui/panel';
import { useAdmin } from '../hooks';
import { LoadError } from '../shared/states';
import { GameStatusBadge } from '../shared/status';
import { GameForm } from './game-form';
import { GameLinks } from './game-links';
import { GameStatusActions } from './game-status-actions';

export function EditGamePage({ id }: { id: string }) {
  const { data: game, error, reload } = useAdmin<GameDetail>(`/games/${id}`);
  const [version, setVersion] = useState(0);
  if (error) return <><PageHeader title="Sửa game" /><LoadError text={error} onRetry={reload} /></>;
  if (!game) return <div aria-busy="true"><span className="sr-only">Đang tải</span><Skeleton width={280} height={32} /><div className="mt-6"><Skeleton height={380} index={1} /></div></div>;
  const name = game.translations.find((t) => t.locale === 'vi')?.name ?? game.translations.find((t) => t.locale === 'en')?.name ?? game.slug;
  const refresh = async () => { await reload(); setVersion((v) => v + 1); };
  return (
    <>
      <div className="flex items-start gap-4">
        <GameIcon game={{ slug: game.slug, name, iconUrl: game.icon_url, coverUrl: game.cover?.url, accentColor: game.accent_color }} px={56} className="hidden size-14 sm:grid" />
        <div className="min-w-0 flex-1">
          <PageHeader
            title={name}
            meta={<><GameStatusBadge status={game.status} /><span className="font-mono">/{game.slug}</span></>}
            actions={<>
              {game.status === 'published' && <Button label="Xem trang" href={`/vi/games/${game.slug}`} target="_blank" icon={<ExternalLink className="size-4" aria-hidden />} />}
              <GameStatusActions id={game.id} status={game.status} onDone={refresh} />
            </>}
          />
        </div>
      </div>
      <GameForm key={version} game={game} onSaved={() => void refresh()} />
      <Panel id="game-links" className="mt-6" title="Nơi lấy code" subtitle="Trang tin, mạng xã hội hoặc wiki nơi game đăng code. Bấm 'Đã xem' sau khi kiểm tra."><GameLinks gameId={game.id} /></Panel>
    </>
  );
}
