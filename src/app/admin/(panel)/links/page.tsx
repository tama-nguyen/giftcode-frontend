import type { Metadata } from 'next';
import { LinksPage } from '@/features/admin/games/links-page';

export const metadata: Metadata = { title: 'Nơi lấy code' };

export default function Page() { return <LinksPage />; }
