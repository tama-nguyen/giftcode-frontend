'use client';

import { Pagination } from '@astryxdesign/core/Pagination';
import { usePathname, useRouter } from 'next/navigation';
import { fill, type Messages } from '@/lib/i18n';

/**
 * Numbered pages, the same on a phone and a desktop. Each number is a real link (`page=`), so every page
 * has an address, search engines can follow it and Back walks through them.
 */
export function ListPager({ page, total, pageSize, query, anchor, m }: { page: number; total: number; pageSize: number; query: string; anchor: string; m: Messages }) {
  const router = useRouter();
  const path = usePathname();
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  const url = (p: number) => {
    const sp = new URLSearchParams(query);
    if (p > 1) sp.set('page', String(p)); else sp.delete('page');
    const s = sp.toString();
    return `${path}${s ? `?${s}` : ''}#${anchor}`;
  };
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div data-pager className="mt-6 flex flex-col items-center gap-3">
      <p className="text-small tabular-nums text-fg-muted">{fill(m.showing, { from, to, total })}</p>
      <Pagination page={page} totalItems={total} pageSize={pageSize} label={m.pagination} getPageHref={url} onChange={(p) => router.push(url(p))} />
    </div>
  );
}
