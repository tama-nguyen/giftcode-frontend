'use client';

import { Button } from '@astryxdesign/core/Button';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import type { Locale, Messages } from '@/lib/i18n';
import { Search } from '@/ui/icons/lucide';

/** A GET form, so the result page is a plain URL; the Astryx controls post their values through `htmlName`. */
export function SearchCodesForm({ locale, m, initial }: { locale: Locale; m: Messages; initial: { q: string; status: string; sort: string } }) {
  const [q, setQ] = useState(initial.q);
  const [status, setStatus] = useState(initial.status);
  const [sort, setSort] = useState(initial.sort);
  return (
    <form method="get" action={`/${locale}/search`} role="search" className="grid grid-cols-2 items-end gap-3 rounded-card border border-border bg-surface p-4 md:grid-cols-[1fr_11rem_11rem_auto]">
      <div className="col-span-2 md:col-span-1"><TextInput type="search" label={m.searchTitle} value={q} onChange={setQ} htmlName="q" placeholder={m.searchPlaceholder} startIcon={<Search className="size-4" aria-hidden />} autoComplete="off" /></div>
      <Selector label={m.filterStatus} value={status} onChange={setStatus} htmlName="status" options={[{ value: 'live', label: m.statusLive }, { value: 'expired', label: m.statusExpired }, { value: 'all', label: m.statusAll }]} />
      <Selector label={m.sortBy} value={sort} onChange={setSort} htmlName="sort" options={[{ value: 'newest', label: m.sortNewest }, { value: 'expiring', label: m.sortExpiring }]} />
      <div className="col-span-2 md:col-span-1"><Button type="submit" label={m.searchBtn} variant="primary" width="100%" /></div>
    </form>
  );
}
