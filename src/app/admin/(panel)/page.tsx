import type { Metadata } from 'next';
import { DashboardPage } from '@/features/admin/dashboard/dashboard-page';

export const metadata: Metadata = { title: 'Tổng quan' };

export default function Page() { return <DashboardPage />; }
