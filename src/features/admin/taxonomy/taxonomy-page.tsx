'use client';

import { Skeleton } from '@astryxdesign/core/Skeleton';
import { useState } from 'react';
import type { Taxonomy, TaxonomyKind, Term } from '@/shared/api/contracts/admin';
import { PageHeader } from '@/ui/page-header';
import { useAdmin } from '../hooks';
import { LoadError } from '../shared/states';
import { TermCard } from './term-card';
import { TermDialog } from './term-dialog';

export function TaxonomyPage() {
  const { data, error, reload } = useAdmin<Taxonomy>('/taxonomy');
  const [editing, setEditing] = useState<{ kind: TaxonomyKind; term?: Term } | null>(null);
  return (
    <>
      <PageHeader title="Nền tảng, thể loại" description="Tên hiện trên trang công khai và trong bộ lọc. Mục đang được game dùng thì không xóa được." />
      {error && <LoadError text={error} onRetry={reload} />}
      {!data && !error && <div className="grid gap-4 xl:grid-cols-2"><Skeleton height={320} /><Skeleton height={320} index={1} /></div>}
      {data && (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          {(['platforms', 'categories'] as const).map((k) => <TermCard key={k} kind={k} terms={data[k]} onAdd={() => setEditing({ kind: k })} onEdit={(t) => setEditing({ kind: k, term: t })} onChanged={reload} />)}
        </div>
      )}
      {editing && <TermDialog {...editing} onClose={() => setEditing(null)} onDone={() => { setEditing(null); void reload(); }} />}
    </>
  );
}
