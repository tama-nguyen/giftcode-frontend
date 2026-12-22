'use client';

import { StatusDot } from '@astryxdesign/core/StatusDot';
import { ClipboardCheck, Flag, RefreshCwOff, Sparkles, Ticket } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { StatTile } from '@/ui/stat-tile';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import type { DashboardOverview, SeriesDay } from '@/shared/api/contracts/admin';
import { useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';
import { LoadError } from '../shared/states';
import { CodesChart } from './codes-chart';
import { RecentActivity } from './recent-activity';
import { ReviewQueue } from './review-queue';
import { SourceHealth } from './source-health';
import { TopLists } from './top-lists';

const DOT = { healthy: 'success', warning: 'warning', degraded: 'error' } as const;

/**
 * Dense overview for 1280-1920px: a KPI row, the codes chart beside source health, the review
 * queue beside recent activity, then usage lists. Every figure comes from /dashboard,
 * /dashboard/series, /sources or /analytics.
 */
export function DashboardPage() {
  const { m } = useAdminI18n();
  const { data, error, reload } = useAdmin<DashboardOverview>('/dashboard');
  const week = useAdmin<{ days: SeriesDay[] }>('/dashboard/series?days=14').data?.days ?? [];
  const d = m.dashboard;
  const reports = data ? Object.entries(data.communityReports24h ?? {}).filter(([k]) => k !== 'worked').reduce((n, [, v]) => n + v, 0) : 0;
  return (
    <>
      <PageHeader
        title={d.title}
        description={d.subtitle}
        meta={data?.automationHealth && <span className="inline-flex items-center gap-2"><StatusDot variant={DOT[data.automationHealth]} label={d.automation[data.automationHealth]} isPulsing={data.automationHealth !== 'healthy'} />{d.automation[data.automationHealth]}</span>}
      />
      {error && <div className="mb-5"><LoadError text={error} onRetry={reload} /></div>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5 xl:gap-4">
        {!data ? !error && [0, 1, 2, 3, 4].map((i) => <Skeleton key={i} index={i} height={124} />) : (
          <>
            <StatTile label={d.pending} value={num(data.review.pendingCodes)} icon={ClipboardCheck} tone="warning" href="/admin/review" alert={data.review.pendingCodes > 0} hint={`${d.pendingHint} · ${num(data.review.flaggedCodes)} ${d.flagged}`} />
            <StatTile label={d.active} value={num(data.codes.ACTIVE ?? 0)} icon={Ticket} tone="success" href="/admin/codes" hint={d.activeHint} />
            <StatTile label={d.new24h} value={num(data.newCodes24h)} icon={Sparkles} tone="brand" href="/admin/codes" hint={d.new24hHint} spark={week.map((x) => x.codesNew)} />
            <StatTile label={d.failing} value={num(data.sourceProblems.length)} icon={RefreshCwOff} tone={data.sourceProblems.length ? 'danger' : 'success'} href="/admin/sources" alert={data.sourceProblems.length > 0} hint={d.failingHint} />
            <StatTile label={d.reports} value={num(reports)} icon={Flag} tone="info" href="/admin/review" hint={`${d.reportsHint} · ${num(data.review.submissions)} ${d.submissions}`} />
          </>
        )}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <CodesChart className="xl:col-span-8" />
        <SourceHealth className="xl:col-span-4" />
        <ReviewQueue className="xl:col-span-8" onChanged={reload} />
        <RecentActivity runs={data?.recentRuns} className="xl:col-span-4" />
        <TopLists />
      </div>
    </>
  );
}
