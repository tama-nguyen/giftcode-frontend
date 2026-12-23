'use client';

import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { reviewCounts } from '@/shared/api/admin/codes';
import { CircleCheck } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAdminQuery } from '../hooks';
import { num } from '../labels';
import { FilterBar } from '../shared/collection';
import { CodeList } from './code-list';
import { readPage, replaceSearch } from './url-state';

const search = (tab: string, page = 1) => {
  const s = new URLSearchParams({ ...(tab !== 'pending' && { tab }), ...(page > 1 && { page: String(page) }) }).toString();
  return s ? `?${s}` : '';
};

/** The review queue: the codes list with a scope switch (waiting / flagged) in its filter bar. */
export function ReviewPage() {
  const params = useSearchParams();
  const tab = params.get('tab') === 'flagged' ? 'flagged' : 'pending';
  const setPage = useCallback((page: number) => replaceSearch(search(tab, page)), [tab]);
  const { data, reload } = useAdminQuery(['review-counts'], reviewCounts);
  const count = (label: string, n?: number) => (n ? `${label} · ${num(n)}` : label);
  return (
    <>
      <PageHeader title="Cần duyệt" description="Code người chơi gửi, code từ nguồn cộng đồng, và code bị báo không dùng được." />
      <CodeList
        key={tab}
        review
        filter={tab === 'pending' ? { status: ['pending'], sort: 'review' } : { needsReview: true, sort: 'review' }}
        page={readPage(params)}
        onPageChange={setPage}
        onChanged={reload}
        toolbar={
          <FilterBar label="Lọc hàng duyệt">
            <SegmentedControl label="Hàng duyệt" value={tab} onChange={(next) => replaceSearch(search(next))}>
              <SegmentedControlItem value="pending" label={count('Chờ duyệt', data?.pending)} />
              <SegmentedControlItem value="flagged" label={count('Cần xem lại', data?.flagged)} />
            </SegmentedControl>
          </FilterBar>
        }
        empty={{ icon: <CircleCheck />, title: 'Đã duyệt hết', description: 'Code mới cần duyệt sẽ hiện ở đây.' }}
      />
    </>
  );
}
