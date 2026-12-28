'use client';

import { HStack } from '@astryxdesign/core/Stack';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { useState } from 'react';
import { getDashboard, getSeries } from '@/shared/api/admin/dashboard';
import { PageHeader } from '@/ui/page-header';
import { StatTile } from '@/ui/stat-tile';
import { useAdminQuery } from '../hooks';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';
import { PageSection, PageSections } from '../shared/page-section';
import { LoadError } from '../shared/states';
import { CodesChart, UsageChart } from './codes-chart';
import { dashboardCopy } from './copy';
import { RecentActivity } from './recent-activity';
import { ReviewQueue } from './review-queue';
import { SourceHealth } from './source-health';
import { TopLists } from './top-lists';
import { VisitsPanel } from './visits-panel';

const DOT = { healthy: 'success', warning: 'warning', degraded: 'error' } as const;

/**
 * The overview, as the Astryx dashboard template: headline tiles, then three groups (what needs
 * doing, codes and sync, usage), each a heading over its blocks. Every figure comes from
 * /dashboard, /dashboard/series, /analytics or /analytics/visits.
 */
export function DashboardPage() {
  const { m, locale } = useAdminI18n();
  const { data, error, reload } = useAdminQuery(['dashboard'], getDashboard);
  const week = useAdminQuery(['series', 14], () => getSeries(14)).data ?? [];
  const d = m.dashboard;
  // the usage chart and the lists under it read the same range
  const [usageDays, setUsageDays] = useState('30');
  return (
    <>
      <PageHeader
        title={d.title}
        description={d.subtitle}
        meta={data && <HStack gap={2} vAlign="center"><StatusDot variant={DOT[data.automationHealth]} label={d.automation[data.automationHealth]} isPulsing={data.automationHealth !== 'healthy'} /><Text type="supporting">{d.automation[data.automationHealth]}</Text></HStack>}
      />
      {error && <LoadError text={error} onRetry={reload} />}
      <PageSections>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {!data ? !error && [0, 1, 2, 3, 4].map((i) => <Skeleton key={i} index={i} height={128} />) : (
            <>
              <StatTile label={d.pending} value={num(data.review.pending)} tone={data.review.pending ? 'warning' : 'success'} href="/admin/review" hint={`${d.pendingHint} · ${num(data.review.flagged)} ${d.flagged}`} />
              <StatTile label={d.active} value={num(data.liveCodes)} tone="success" href="/admin/codes" hint={d.activeHint} />
              <StatTile label={d.new24h} value={num(data.newCodes24h)} tone="accent" href="/admin/codes" hint={d.new24hHint} spark={week.map((x) => x.codesNew)} />
              <StatTile label={d.failing} value={num(data.failingSources)} tone={data.failingSources ? 'error' : 'success'} href={data.openAlerts && !data.failingSources ? '/admin/channels?alert=1' : '/admin/sources'} hint={`${d.failingHint} · ${dashboardCopy(locale).alerts(data.openAlerts)}`} />
              <StatTile label={d.reports} value={num(data.badReports24h)} tone={data.badReports24h ? 'warning' : 'neutral'} href="/admin/review" hint={`${d.reportsHint} · ${num(data.review.submissions)} ${d.submissions}`} />
            </>
          )}
        </div>
        <PageSection id="todo" title={d.secTodo} description={d.secTodoSub}>
          <div className="grid items-stretch gap-4 xl:grid-cols-12">
            <ReviewQueue rows={data?.reviewQueue} className="xl:col-span-7" onChanged={reload} />
            <SourceHealth sources={data?.sources} className="xl:col-span-5" />
          </div>
        </PageSection>
        <PageSection id="sync" title={d.secSync} description={d.secSyncSub}>
          <div className="grid items-stretch gap-4 xl:grid-cols-12">
            <CodesChart className="xl:col-span-7" />
            <RecentActivity runs={data?.recentRuns} activity={data?.activity} className="xl:col-span-5" />
          </div>
        </PageSection>
        <PageSection id="usage" title={d.secUsage} description={d.secUsageSub}>
          <VisitsPanel />
          <UsageChart days={usageDays} onDaysChange={setUsageDays} />
          <div className="grid items-stretch gap-4 xl:grid-cols-12">
            <TopLists days={Number(usageDays)} />
          </div>
        </PageSection>
      </PageSections>
    </>
  );
}
