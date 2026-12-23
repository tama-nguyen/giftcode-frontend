'use client';

import { Skeleton } from '@astryxdesign/core/Skeleton';
import { useState } from 'react';
import type { TaxonomyKind, Term } from '@/shared/api/contracts/admin';
import { PageHeader } from '@/ui/page-header';
import { getTaxonomy } from '@/shared/api/admin/taxonomy';
import { useAdminQuery } from '../hooks';
import { PageSections } from '../shared/page-section';
import { LoadError } from '../shared/states';
import { TermCard } from './term-card';
import { TermDialog } from './term-dialog';

/** Platforms and categories, as the Astryx settings template: one group each, a table on the right. */
export function TaxonomyPage() {
  const { data, error, reload } = useAdminQuery(['taxonomy'], getTaxonomy);
  const [editing, setEditing] = useState<{ kind: TaxonomyKind; term?: Term } | null>(null);
  return (
    <>
      <PageHeader title="Nền tảng, thể loại" description="Tên hiện trên trang công khai và trong bộ lọc. Mục đang được game dùng thì không xóa được." />
      {error && <LoadError text={error} onRetry={reload} />}
      {!data && !error && <Skeleton height={320} />}
      {data && (
        <PageSections>
          {(['platforms', 'categories'] as const).map((k) => <TermCard key={k} kind={k} terms={data[k]} onAdd={() => setEditing({ kind: k })} onEdit={(t) => setEditing({ kind: k, term: t })} onChanged={reload} />)}
        </PageSections>
      )}
      {editing && <TermDialog {...editing} onClose={() => setEditing(null)} onDone={() => { setEditing(null); void reload(); }} />}
    </>
  );
}
