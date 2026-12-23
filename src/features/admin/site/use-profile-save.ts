'use client';

import { isStaleProfile, saveProfile, type SiteProfile } from '@/shared/api/admin/site';
import { useAction } from '../hooks';
import { useSiteCopy } from './copy';

/** Saves the whole profile; `onStale` hears that somebody else saved it first. */
export function useProfileSave(onSaved: () => Promise<void>, onStale: () => void) {
  const c = useSiteCopy();
  const { run, busy } = useAction();
  async function save(profile: SiteProfile) {
    const ok = await run(async () => {
      try { await saveProfile(profile); } catch (e) { if (isStaleProfile(e)) onStale(); throw e; }
    }, c.saved);
    if (ok) await onSaved();
  }
  return { save, busy };
}
