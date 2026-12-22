'use client';

import { Icon } from '@astryxdesign/core/Icon';
import { Button } from '@astryxdesign/core/Button';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Download, Plus, Ticket } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAdminI18n } from '../i18n';
import { useGames } from '../shared/game-select';
import { useMe } from '../shell/admin-shell';
import { CodeFilters, EMPTY_FILTERS, filterQuery, type Filters } from './code-filters';
import { CodeList } from './code-list';
import { NewCodeDialog } from './new-code-dialog';

/** Admin codes, from the Astryx table template: header with actions, one filter row, the table. */
export function CodesPage() {
  const { owner } = useMe();
  const { m } = useAdminI18n();
  const { games } = useGames();
  const params = useSearchParams();
  const fromUrl = params.get('q') ?? '';
  const [filters, setFilters] = useState<Filters>({ ...EMPTY_FILTERS, q: fromUrl });
  const [creating, setCreating] = useState(false);
  const [version, setVersion] = useState(0);
  // the top bar search lands here with ?q=
  const [seenUrl, setSeenUrl] = useState(fromUrl);
  if (seenUrl !== fromUrl) { setSeenUrl(fromUrl); setFilters((f) => ({ ...f, q: fromUrl })); }
  return (
    <>
      <PageHeader
        title="Code"
        description="Tìm, sửa và đổi trạng thái code của mọi game."
        actions={<>
          {owner && <Button label="Xuất CSV" variant="ghost" href="/admin-api/export/giftcodes.csv" icon={<Icon icon={Download} />} />}
          <Button label="Thêm code" variant="primary" icon={<Icon icon={Plus} />} onClick={() => setCreating(true)} />
        </>}
      />
      <CodeList
        query={filterQuery(filters)}
        games={games}
        version={version}
        empty={{ icon: <Ticket />, title: m.common.noResults, description: 'Thử bỏ bớt bộ lọc, hoặc thêm code mới.' }}
        toolbar={<CodeFilters games={games} value={filters} onChange={setFilters} />}
      />
      {creating && <NewCodeDialog games={games} onClose={() => setCreating(false)} onDone={() => { setCreating(false); setVersion((v) => v + 1); }} />}
    </>
  );
}
