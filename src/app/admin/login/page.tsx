import type { Metadata } from 'next';
import { LoginForm } from '@/features/admin/auth/login-form';
import { env } from '@/lib/env';
import { LogoMark } from '@/ui/logo-mark';

export const metadata: Metadata = { title: 'Đăng nhập' };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark className="size-12" />
          <h1 className="mt-4 text-title font-semibold tracking-tight">Đăng nhập quản trị</h1>
          <p className="mt-1 text-body text-fg-muted">{env.siteName}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-6 shadow-raised sm:p-8"><LoginForm /></div>
      </div>
    </main>
  );
}
