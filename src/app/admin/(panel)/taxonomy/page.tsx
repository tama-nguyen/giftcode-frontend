import type { Metadata } from 'next';
import { TaxonomyPage } from '@/features/admin/taxonomy/taxonomy-page';

export const metadata: Metadata = { title: 'Nền tảng, thể loại' };

export default function Page() { return <TaxonomyPage />; }
