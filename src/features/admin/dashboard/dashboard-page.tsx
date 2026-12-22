'use client';

import { HStack } from '@astryxdesign/core/Stack';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import type { DashboardOverview, SeriesDay } from '@/shared/api/contracts/admin';
import { PageHeader } from '@/ui/page-header';
import { StatTile } from '@/ui/stat-tile';
import { useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';
import { PageSection, PageSections } from '../shared/page-section';
import { LoadError } from '../shared/states';
import { CodesChart, UsageChart } from './codes-chart';
import { RecentActivity } from './recent-activity';
import { ReviewQueue } from './review-queue';
import { SourceHealth } from './source-health';
import { TopLists } from './top-lists';

const DOT = { healthy: 'success', warning: 'warning', degraded: 'error' } as const;

/**
 * The overview, as the Astryx dashboard template: headline tiles, then three groups (what needs
 * doing, codes and sync, usage), each a heading over its blocks. Every figure comes from
 * /dashboard, /dashboard/series, /sources or /analytics.
 */
export function DashboardPage() {
  const { m } = useAdminI18n();
  const { data, error, reload } = useAdmin<DashboardOverview>('/dashboard');
  const week = useAdmin<{ days: SeriesDay[] }>('/dashboard/series?days=14').data?.days ?? [];
  const d = m.dashboard;
  const reports = data ? Object.entries(data.communityReports24h ?? {}).filter(([k]) => k !== 'worked').reduce((n, [, v]) => n + v, 0) : 0;
  const problems = data?.sourceProblems.length ?? 0;
  return (
    <>
      <PageHeader
        title={d.title}
        description={d.subtitle}
        meta={data?.automationHealth && <HStack gap={2} vAlign="center"><StatusDot variant={DOT[data.automationHealth]} label={d.automation[data.automationHealth]} isPulsing={data.automationHealth !== 'healthy'} /><Text type="supporting">{d.automation[data.automationHealth]}</Text></HStack>}
      />
      {error && <LoadError text={error} onRetry={reload} />}
      <PageSections>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {!data ? !error && [0, 1, 2, 3, 4].map((i) => <Skeleton key={i} index={i} height={128} />) : (
            <>
              <StatTile label={d.pending} value={num(data.review.pendingCodes)} tone={data.review.pendingCodes ? 'warning' : 'success'} href="/admin/review" hint={`${d.pendingHint} · ${num(data.review.flaggedCodes)} ${d.flagged}`} />
              <StatTile label={d.active} value={num(data.codes.ACTIVE ?? 0)} tone="success" href="/admin/codes" hint={d.activeHint} />
              <StatTile label={d.new24h} value={num(data.newCodes24h)} tone="accent" href="/admin/codes" hint={d.new24hHint} spark={week.map((x) => x.codesNew)} />
              <StatTile label={d.failing} value={num(problems)} tone={problems ? 'error' : 'success'} href="/admin/sources" hint={d.failingHint} />
              <StatTile label={d.reports} value={num(reports)} tone={reports ? 'warning' : 'neutral'} href="/admin/review" hint={`${d.reportsHint} · ${num(data.review.submissions)} ${d.submissions}`} />
            </>
          )}
        </div>
        <PageSection id="todo" title={d.secTodo} description={d.secTodoSub}>
          <div className="grid items-stretch gap-4 xl:grid-cols-12">
            <ReviewQueue className="xl:col-span-7" onChanged={reload} />
            <SourceHealth className="xl:col-span-5" />
          </div>
        </PageSection>
        <PageSection id="sync" title={d.secSync} description={d.secSyncSub}>
          <div className="grid items-stretch gap-4 xl:grid-cols-12">
            <CodesChart className="xl:col-span-7" />
            <RecentActivity runs={data?.recentRuns} className="xl:col-span-5" />
          </div>
        </PageSection>
        <PageSection id="usage" title={d.secUsage} description={d.secUsageSub}>
          <UsageChart />
          <div className="grid items-stretch gap-4 xl:grid-cols-12">
            <TopLists />
          </div>
        </PageSection>
      </PageSections>
    </>
  );
}
