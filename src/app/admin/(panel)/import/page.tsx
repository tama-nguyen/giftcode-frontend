import type { Metadata } from 'next';
import { ImportPage } from '@/features/admin/import/import-page';

export const metadata: Metadata = { title: 'Nhập nhanh' };

export default function Page() { return <ImportPage />; }
