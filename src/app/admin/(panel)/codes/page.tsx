import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CodesPage } from '@/features/admin/codes/codes-page';

export const metadata: Metadata = { title: 'Code' };

/** Suspense: the page reads ?q= from the top bar search. */
export default function Page() { return <Suspense><CodesPage /></Suspense>; }
