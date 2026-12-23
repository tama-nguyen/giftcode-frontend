import type { Metadata } from 'next';
import { Suspense } from 'react';
import { GamesPage } from '@/features/admin/games/games-page';

export const metadata: Metadata = { title: 'Game' };

/** Suspense: the list reads its filters from the URL. */
export default function Page() { return <Suspense><GamesPage /></Suspense>; }
