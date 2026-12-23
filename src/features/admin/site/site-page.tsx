'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { VStack } from '@astryxdesign/core/Stack';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { getSiteContent, PAGE_KEYS, type PageKey } from '@/shared/api/admin/site';
import { Lock } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { Panel } from '@/ui/panel';
import { replaceSearch } from '../codes/url-state';
import { useAdminQuery } from '../hooks';
import { LoadError } from '../shared/states';
import { useMe } from '../shell/admin-shell';
import { BrandTab } from './brand-tab';
import { useSiteCopy } from './copy';
import { NavigationTab } from './navigation-tab';
import { PagesTab } from './pages-tab';
import { SectionsCard } from './sections-card';
import { SlidesCard } from './slides-card';
import { TrackingTab } from './tracking-tab';

const TABS = ['brand', 'home', 'menus', 'pages', 'tracking'] as const;
type TabKey = (typeof TABS)[number];

export function SitePage() {
  const { owner } = useMe();
  const c = useSiteCopy();
  if (!owner) return <><PageHeader title={c.title} /><Panel><EmptyState icon={<Lock />} title={c.ownerOnly} description={c.ownerOnlyText} /></Panel></>;
  return <SiteOwnerView />;
}

/** The tab and the picked page live in the URL: ?tab=pages&page=about */
function SiteOwnerView() {
  const c = useSiteCopy();
  const params = useSearchParams();
  const tab: TabKey = TABS.find((t) => t === params.get('tab')) ?? 'brand';
  const pageKey: PageKey = PAGE_KEYS.find((k) => k === params.get('page')) ?? 'home';
  const go = (next: TabKey, page: PageKey = pageKey) => replaceSearch(`?${new URLSearchParams({ tab: next, ...(next === 'pages' && { page }) })}`);
  const { data, error, reload } = useAdminQuery(['site'], getSiteContent);
  const [stale, setStale] = useState(false);
  const onStale = () => setStale(true);
  const reloadLatest = async () => { await reload(); setStale(false); };
  return (
    <>
      <PageHeader title={c.title} description={c.description} />
      <VStack gap={6} hAlign="stretch">
        <TabList value={tab} onChange={(t) => go(t as TabKey)} hasDivider role="tablist">
          {TABS.map((t) => <Tab key={t} value={t} label={c.tabs[t]} panelId={`site-${t}`} />)}
        </TabList>
        {stale && <Banner status="warning" title={c.stale} description={c.staleText} endContent={<Button label={c.reload} onClick={() => void reloadLatest()} />} />}
        {error && <LoadError text={error} onRetry={reload} />}
        {!data && !error && <Skeleton height={320} />}
        {/* every panel stays mounted, so unsaved edits survive a change of tab */}
        {data && (
          <>
            <div id="site-brand" role="tabpanel" hidden={tab !== 'brand'}><BrandTab profile={data.profile} onSaved={reload} onStale={onStale} /></div>
            <div id="site-home" role="tabpanel" hidden={tab !== 'home'}>
              <VStack gap={6} hAlign="stretch">
                <SlidesCard slides={data.spotlights} onChanged={reload} />
                <SectionsCard profile={data.profile} onSaved={reload} onStale={onStale} />
              </VStack>
            </div>
            <div id="site-menus" role="tabpanel" hidden={tab !== 'menus'}><NavigationTab navigation={data.navigation} defaults={data.defaultNavigation} onSaved={reload} onStale={onStale} /></div>
            <div id="site-pages" role="tabpanel" hidden={tab !== 'pages'}><PagesTab pages={data.pages} site={{ siteName: data.profile.siteName, contactEmail: data.profile.contactEmail, tracking: { gaId: data.tracking.ga4MeasurementId, adsId: data.tracking.googleAdsId, gtmId: data.tracking.gtmContainerId } }} current={pageKey} onPick={(k) => go('pages', k)} onSaved={reload} onStale={onStale} /></div>
            <div id="site-tracking" role="tabpanel" hidden={tab !== 'tracking'}><TrackingTab tracking={data.tracking} onSaved={reload} /></div>
          </>
        )}
      </VStack>
    </>
  );
}
