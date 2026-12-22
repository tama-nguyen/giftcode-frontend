import type { Metadata } from 'next';
import { SourcesPage } from '@/features/admin/sources/sources-page';

export const metadata: Metadata = { title: 'Nguồn đồng bộ' };

export default function Page() { return <SourcesPage />; }
