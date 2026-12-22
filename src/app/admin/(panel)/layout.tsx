import type { ReactNode } from 'react';
import { AdminShell } from '@/features/admin/shell/admin-shell';
import { env } from '@/lib/env';

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <AdminShell siteName={env.siteName}>{children}</AdminShell>;
}
