import type { Metadata } from 'next';
import { ReviewPage } from '@/features/admin/codes/review-page';

export const metadata: Metadata = { title: 'Cần duyệt' };

export default function Page() { return <ReviewPage />; }
