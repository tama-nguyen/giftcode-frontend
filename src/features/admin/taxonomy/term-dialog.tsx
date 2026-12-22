'use client';

import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import type { TaxonomyKind, Term } from '@/shared/api/contracts/admin';
import { admin } from '@/shared/api/admin/client';
import { useAction } from '../hooks';
import { FormDialog } from '../shared/form-dialog';

export const KIND_TEXT: Record<TaxonomyKind, { one: string; many: string }> = { platforms: { one: 'nền tảng', many: 'Nền tảng' }, categories: { one: 'thể loại', many: 'Thể loại' } };
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Add a term, or rename one (the slug of an existing term stays fixed because games point to it). */
export function TermDialog({ kind, term, onClose, onDone }: { kind: TaxonomyKind; term?: Term; onClose: () => void; onDone: () => void }) {
  const { run, busy } = useAction();
  const one = KIND_TEXT[kind].one;
  const [slug, setSlug] = useState(term?.slug ?? '');
  const [vi, setVi] = useState(term?.names.vi ?? '');
  const [en, setEn] = useState(term?.names.en ?? '');
  const bad = !!slug && !SLUG.test(slug.trim().toLowerCase());
  async function submit() {
    if (await run(() => admin(`/taxonomy/${kind}/${slug.trim().toLowerCase()}`, { method: 'PUT', body: { vi: vi.trim(), en: en.trim() } }), term ? 'Đã đổi tên.' : `Đã thêm ${one}.`)) onDone();
  }
  return (
    <FormDialog title={term ? `Đổi tên ${one}` : `Thêm ${one}`} onClose={onClose} onSubmit={submit} submitLabel="Lưu" busy={busy} canSubmit={!!slug && !bad && !!vi.trim() && !!en.trim()} width={460} grid={false}>
      <TextInput label="Slug" value={slug} onChange={setSlug} isReadOnly={!!term} description={term ? 'Không đổi được slug.' : 'Chữ thường, số và gạch ngang.'} status={bad ? { type: 'error', message: 'Chỉ chữ thường, số và gạch ngang.' } : undefined} hasSpellCheck={false} isRequired />
      <TextInput label="Tên tiếng Việt" value={vi} onChange={setVi} isRequired />
      <TextInput label="Tên tiếng Anh" value={en} onChange={setEn} isRequired />
    </FormDialog>
  );
}
