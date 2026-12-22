'use client';

import { Tab, TabList } from '@astryxdesign/core/TabList';
import { VStack } from '@astryxdesign/core/Stack';
import { Badge } from '@astryxdesign/core/Badge';
import { useState } from 'react';
import type { DashboardOverview } from '@/shared/api/contracts/admin';
import { CircleCheck } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { useAdmin } from '../hooks';
import { num } from '../labels';
import { useGames } from '../shared/game-select';
import { CodeList } from './code-list';

export function ReviewPage() {
  const [tab, setTab] = useState('pending');
  const { games } = useGames();
  const { data, reload } = useAdmin<DashboardOverview>('/dashboard');
  const count = (n?: number) => (n ? <Badge variant="warning" label={num(n)} /> : undefined);
  return (
    <>
      <PageHeader title="Cần duyệt" description="Code người chơi gửi, code từ nguồn cộng đồng, và code bị báo không dùng được." />
      <VStack paddingBlockEnd={4}>
        <TabList value={tab} onChange={setTab} hasDivider role="tablist">
          <Tab value="pending" panelId="review-panel" label="Chờ duyệt" endContent={count(data?.review.pendingCodes)} />
          <Tab value="flagged" panelId="review-panel" label="Cần xem lại" endContent={count(data?.review.flaggedCodes)} />
        </TabList>
      </VStack>
      <VStack id="review-panel" role="tabpanel">
      <CodeList key={tab} review query={tab === 'pending' ? 'status=PENDING' : 'needsReview=true&sort=review'} games={games} onChanged={reload} empty={{ icon: <CircleCheck />, title: 'Đã duyệt hết', description: 'Code mới cần duyệt sẽ hiện ở đây.' }} />
      </VStack>
    </>
  );
}
