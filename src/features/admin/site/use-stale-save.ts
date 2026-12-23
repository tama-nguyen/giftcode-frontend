'use client';

import { isStale } from '@/shared/api/admin/site';
import { useAction } from '../hooks';
import { useSiteCopy } from './copy';

/** Saves one form of the site screen; `onStale` hears that somebody else saved it first. */
export function useStaleSave<T>(write: (value: T) => Promise<void>, onSaved: () => Promise<void>, onStale: () => void) {
  const c = useSiteCopy();
  const { run, busy } = useAction();
  async function save(value: T) {
    const ok = await run(async () => {
      try { await write(value); } catch (e) { if (isStale(e)) onStale(); throw e; }
    }, c.saved);
    if (ok) await onSaved();
  }
  return { save, busy };
}
