'use client';

import { Button } from '@astryxdesign/core/Button';
import { Pagination } from '@astryxdesign/core/Pagination';
import { usePathname, useRouter } from 'next/navigation';
import { fill, type Messages } from '@/lib/i18n';
import { ChevronDown } from '@/ui/icons/lucide';

/**
 * Numbered pages from the tablet up; on a phone one big "Xem thêm" for the next page. Both are
 * plain URL changes (`page=`), so every page has an address and Back walks through them.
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
      <div className="max-sm:hidden"><Pagination page={page} totalItems={total} pageSize={pageSize} onChange={(p) => router.push(url(p))} /></div>
      {/* Astryx Pagination brings its own labelled nav; this one is the phone's */}
      <nav aria-label={m.pagination} className="flex w-full flex-col items-center gap-2 sm:hidden">
      {page < pages && <div className="w-full"><Button label={m.loadMore} href={url(page + 1)} width="100%" variant="secondary" endContent={<ChevronDown className="size-4" aria-hidden />} /></div>}
      {page > 1 && <div><Button label={m.prev} href={url(page - 1)} variant="ghost" size="sm" /></div>}
      </nav>
    </div>
  );
}
