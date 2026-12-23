import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ChannelsPage } from '@/features/admin/channels/channels-page';

export const metadata: Metadata = { title: 'Kênh code' };

/** Suspense: the filters and page are read from the URL. */
export default function Page() { return <Suspense><ChannelsPage /></Suspense>; }
