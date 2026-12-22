'use client';

import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { useState } from 'react';
import type { DashboardOverview } from '@/shared/api/contracts/admin';
import { CircleCheck } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAdmin } from '../hooks';
import { num } from '../labels';
import { FilterBar } from '../shared/collection';
import { useGames } from '../shared/game-select';
import { CodeList } from './code-list';

/** The review queue: the codes list with a scope switch (waiting / flagged) in its filter bar. */
export function ReviewPage() {
  const [tab, setTab] = useState('pending');
  const { games } = useGames();
  const { data, reload } = useAdmin<DashboardOverview>('/dashboard');
  const count = (label: string, n?: number) => (n ? `${label} · ${num(n)}` : label);
  return (
    <>
      <PageHeader title="Cần duyệt" description="Code người chơi gửi, code từ nguồn cộng đồng, và code bị báo không dùng được." />
      <CodeList
        key={tab}
        review
        query={tab === 'pending' ? 'status=PENDING' : 'needsReview=true&sort=review'}
        games={games}
        onChanged={reload}
        toolbar={
          <FilterBar label="Lọc hàng duyệt">
            <SegmentedControl label="Hàng duyệt" value={tab} onChange={setTab}>
              <SegmentedControlItem value="pending" label={count('Chờ duyệt', data?.review.pendingCodes)} />
              <SegmentedControlItem value="flagged" label={count('Cần xem lại', data?.review.flaggedCodes)} />
            </SegmentedControl>
          </FilterBar>
        }
        empty={{ icon: <CircleCheck />, title: 'Đã duyệt hết', description: 'Code mới cần duyệt sẽ hiện ở đây.' }}
      />
    </>
  );
}
