import type { Metadata } from 'next';
import { GamesPage } from '@/features/admin/games/games-page';

export const metadata: Metadata = { title: 'Game' };

export default function Page() { return <GamesPage />; }
