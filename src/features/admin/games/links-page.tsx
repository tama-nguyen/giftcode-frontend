'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { VStack } from '@astryxdesign/core/Stack';
import { useState } from 'react';
import { ExternalLink, Link2 } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { Collection, FilterBar } from '../shared/collection';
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
      <PageHeader
        title="Nơi lấy code"
        description="Mở nhanh các trang game đăng code, rồi đánh dấu đã xem để biết lần kiểm tra gần nhất."
        actions={game && <Button label="Mở trang sửa game" href={`/admin/games/${game.id}`} icon={<Icon icon={ExternalLink} />} />}
      />
      {error && <LoadError text={error} onRetry={reload} />}
      <Collection label={game ? `Link của ${gameName(game)}` : 'Link'} toolbar={<FilterBar label="Chọn game"><GameSelect games={games} value={gameId} onChange={setGameId} isLabelHidden width={320} /></FilterBar>}>
        {game ? <GameLinks key={game.id} gameId={game.id} /> : <VStack paddingBlock={10}><EmptyState icon={<Link2 />} title="Chọn một game" description="Link của game đó hiện ở đây, mở ở tab mới." /></VStack>}
      </Collection>
    </>
  );
}
