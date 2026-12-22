import type { Metadata } from 'next';
import { WorkersPage } from '@/features/admin/workers/workers-page';

export const metadata: Metadata = { title: 'Tác vụ nền' };

export default function Page() { return <WorkersPage />; }
