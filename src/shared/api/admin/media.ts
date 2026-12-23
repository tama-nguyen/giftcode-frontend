'use client';

import type { Schemas } from '../types';
import { adminUploadTo } from './http';

/** Uploads an image; the API refuses it without an alt text in both languages. */
export function uploadMedia(file: File, altVi: string, altEn: string): Promise<Schemas['MediaResponse']> {
  const form = new FormData();
  form.set('file', file);
  form.set('altVi', altVi);
  form.set('altEn', altEn);
  return adminUploadTo<Schemas['MediaResponse']>('/api/v1/admin/media', form);
}
