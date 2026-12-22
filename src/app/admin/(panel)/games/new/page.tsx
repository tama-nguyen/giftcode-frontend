import type { Metadata } from 'next';
import { NewGamePage } from '@/features/admin/games/new-game-page';

export const metadata: Metadata = { title: 'Thêm game' };

export default function Page() { return <NewGamePage />; }
