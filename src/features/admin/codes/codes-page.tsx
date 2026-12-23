'use client';

import { Icon } from '@astryxdesign/core/Icon';
import { Button } from '@astryxdesign/core/Button';
import { useSearchParams } from 'next/navigation';
import { useCallback, useState } from 'react';
import { codesExportHref } from '@/shared/api/admin/codes';
import { Download, Plus, Ticket } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAdminI18n } from '../i18n';
import { useGames } from '../shared/game-select';
import { useMe } from '../shell/admin-shell';
import { CodeFilters } from './code-filters';
import { CodeList } from './code-list';
import { NewCodeDialog } from './new-code-dialog';
import { filtersSearch, readFilters, readPage, replaceSearch, type Filters } from './url-state';

/** Admin codes, from the Astryx table template: header with actions, one filter row, the table. */
export function CodesPage() {
  const { owner } = useMe();
  const { m } = useAdminI18n();
  const { games } = useGames();
  const params = useSearchParams();
  const search = params.toString();
  const filters = readFilters(params);
  const page = readPage(params);
  const [creating, setCreating] = useState(false);
  const [version, setVersion] = useState(0);
  // a new filter starts again at the first page
  const setFilters = useCallback((next: Filters) => replaceSearch(filtersSearch(next)), []);
  const setPage = useCallback((next: number) => replaceSearch(filtersSearch(readFilters(new URLSearchParams(search)), next)), [search]);
  const { q, gameId, status, sort, review } = filters;
  return (
    <>
      <PageHeader
        title="Code"
        description="Tìm, sửa và đổi trạng thái code của mọi game."
        actions={<>
          {owner && <Button label="Xuất CSV" variant="ghost" href={codesExportHref({ q, gameId, status: status === 'all' ? [] : [status], sort, needsReview: review })} tooltip="Xuất mọi code khớp bộ lọc đang chọn" icon={<Icon icon={Download} />} />}
          <Button label="Thêm code" variant="primary" icon={<Icon icon={Plus} />} onClick={() => setCreating(true)} />
        </>}
      />
      <CodeList
        filter={{ q, gameId, status: status === 'all' ? [] : [status], sort, needsReview: review }}
        page={page}
        onPageChange={setPage}
        version={version}
        empty={{ icon: <Ticket />, title: m.common.noResults, description: 'Thử bỏ bớt bộ lọc, hoặc thêm code mới.' }}
        toolbar={<CodeFilters games={games} value={filters} onChange={setFilters} />}
      />
      {creating && <NewCodeDialog games={games} onClose={() => setCreating(false)} onDone={() => { setCreating(false); setVersion((v) => v + 1); }} />}
    </>
  );
}
