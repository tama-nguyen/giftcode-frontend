import type { Metadata } from 'next';
import { AdsPage } from '@/features/admin/ads/ads-page';

export const metadata: Metadata = { title: 'Quảng cáo' };

export default function Page() { return <AdsPage />; }
