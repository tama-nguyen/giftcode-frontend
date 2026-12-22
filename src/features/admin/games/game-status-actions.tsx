'use client';

import { Button } from '@astryxdesign/core/Button';
import { Archive, EyeOff, Send } from '@/ui/icons/lucide';
import { useConfirm } from '../shared/confirm';
import { admin } from '@/shared/api/admin/client';
import { useAction } from '../hooks';
import type { GameStatus } from '@/shared/api/contracts/admin';

const ACTIONS: Record<GameStatus, { to: GameStatus; label: string; icon: typeof Send; primary?: boolean }[]> = {
  draft: [{ to: 'published', label: 'Đăng game', icon: Send, primary: true }, { to: 'archived', label: 'Lưu trữ', icon: Archive }],
  published: [{ to: 'draft', label: 'Ẩn (về nháp)', icon: EyeOff }, { to: 'archived', label: 'Lưu trữ', icon: Archive }],
  archived: [{ to: 'published', label: 'Đăng lại', icon: Send, primary: true }, { to: 'draft', label: 'Về nháp', icon: EyeOff }],
};

/** Publish, hide or archive a game. Hiding or archiving asks first because the public page disappears. */
export function useGameStatus(onDone: () => void) {
  const { run, busy } = useAction();
  const confirm = useConfirm();
  async function go(id: string, to: GameStatus, label: string) {
    if (to !== 'published' && !(await confirm({ title: `${label}?`, body: 'Trang game sẽ không còn hiện trên web cho tới khi đăng lại.', confirm: label })).ok) return;
    if (await run(() => admin(`/games/${id}/status`, { method: 'POST', body: { status: to } }), to === 'published' ? 'Đã đăng game.' : to === 'draft' ? 'Đã chuyển về nháp.' : 'Đã lưu trữ game.')) onDone();
  }
  return { go, busy };
}

export const statusActions = (s: GameStatus) => ACTIONS[s];

export function GameStatusActions({ id, status, onDone }: { id: string; status: GameStatus; onDone: () => void }) {
  const { go, busy } = useGameStatus(onDone);
  return <>{ACTIONS[status].map((a) => <Button key={a.to} label={a.label} variant={a.primary ? 'primary' : 'secondary'} isDisabled={busy} icon={<a.icon className="size-4" aria-hidden />} onClick={() => go(id, a.to, a.label)} />)}</>;
}
