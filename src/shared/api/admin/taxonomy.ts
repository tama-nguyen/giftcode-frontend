'use client';

import type { Taxonomy, TaxonomyKind, Term } from '../contracts/admin';
import type { Schemas } from '../types';
import { adminApi, unwrap } from './http';

const toTerm = (t: Schemas['TermResponse']): Term => ({ id: t.id, slug: t.slug, names: { vi: t.names['vi'], en: t.names['en'] } });

export async function getTaxonomy(): Promise<Taxonomy> {
  const [platforms, categories] = await Promise.all([adminApi.GET('/api/v1/admin/platforms'), adminApi.GET('/api/v1/admin/categories')]);
  return { platforms: unwrap(platforms).items.map(toTerm), categories: unwrap(categories).items.map(toTerm) };
}

/** Creates the term, or renames it when the slug exists. */
export async function saveTerm(kind: TaxonomyKind, slug: string, names: { vi: string; en: string }): Promise<void> {
  unwrap(await adminApi.PUT(`/api/v1/admin/${kind}/{slug}`, { params: { path: { slug } }, body: { names } }));
}

export async function deleteTerm(kind: TaxonomyKind, slug: string): Promise<void> {
  unwrap(await adminApi.DELETE(`/api/v1/admin/${kind}/{slug}`, { params: { path: { slug } } }));
}
