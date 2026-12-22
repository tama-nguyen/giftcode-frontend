import type { Metadata } from 'next';
import { EditGamePage } from '@/features/admin/games/edit-game-page';

export const metadata: Metadata = { title: 'Sửa game' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <EditGamePage id={(await params).id} />; }
