import '@/styles/globals.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { AdminProviders } from '@/features/admin/i18n';
import { bootScript } from '@/lib/boot-script';
import { env } from '@/lib/env';
import { fontVars } from '@/lib/fonts';

export const metadata: Metadata = { title: { default: 'Quản trị', template: `%s | Quản trị ${env.siteName}` }, robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f6f6fb' }, { media: '(prefers-color-scheme: dark)', color: '#0d0c14' }] };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={fontVars} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: bootScript }} /></head>
      <body className="bg-canvas text-body text-fg">
        <AdminProviders>{children}</AdminProviders>
      </body>
    </html>
  );
}
