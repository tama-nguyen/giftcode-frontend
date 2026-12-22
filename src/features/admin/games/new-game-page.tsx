'use client';

import { useRouter } from 'next/navigation';
import { PageHeader } from '@/ui/page-header';
import { GameForm } from './game-form';

export function NewGamePage() {
  const router = useRouter();
  return (
    <>
      <PageHeader title="Thêm game" description="Điền những gì đã xác minh được. Ô nào chưa chắc thì để trống." />
      <GameForm onSaved={(id) => router.push(`/admin/games/${id}`)} />
    </>
  );
}
