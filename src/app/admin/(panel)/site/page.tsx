import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SitePage } from '@/features/admin/site/site-page';

export const metadata: Metadata = { title: 'Nội dung trang' };

/** Suspense: the tab and the picked page are read from the URL. */
export default function Page() { return <Suspense><SitePage /></Suspense>; }
