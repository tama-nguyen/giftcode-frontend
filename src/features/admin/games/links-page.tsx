'use client';

import { Button } from '@astryxdesign/core/Button';
import { useState } from 'react';
import { ExternalLink } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { Panel } from '@/ui/panel';
import { GameSelect, gameName, useGames } from '../shared/game-select';
import { LoadError } from '../shared/states';
import { GameLinks } from './game-links';

/** All "where to get codes" links of one game, for the daily round of checking sources by hand. */
export function LinksPage() {
  const { games, error, reload } = useGames();
  const [gameId, setGameId] = useState('');
  const game = games.find((g) => g.id === gameId);
  return (
    <>
      <PageHeader title="Nơi lấy code" description="Mở nhanh các trang game đăng code, rồi đánh dấu đã xem để biết lần kiểm tra gần nhất." />
      {error && <div className="mb-4"><LoadError text={error} onRetry={reload} /></div>}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-80"><GameSelect games={games} value={gameId} onChange={setGameId} /></div>
        {game && <Button label="Mở trang sửa game" href={`/admin/games/${game.id}`} icon={<ExternalLink className="size-4" aria-hidden />} />}
      </div>
      {game && <Panel id="links" title={gameName(game)} subtitle="Link mở ở tab mới."><GameLinks key={game.id} gameId={game.id} /></Panel>}
    </>
  );
}
