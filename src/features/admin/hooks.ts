'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAdminToast } from './shared/toast';
import { admin } from '@/shared/api/admin/client';
import { errorText } from './errors';

/** Loads a path on mount and whenever it changes; `null` skips. A slow older answer never overwrites a newer one. */
export function useAdmin<T>(path: string | null) {
  const [state, setState] = useState<{ path: string | null; data: T | null; error: string; failure: unknown }>({ path: null, data: null, error: '', failure: null });
  const latest = useRef(0);
  const reload = useCallback(async () => {
    const ticket = ++latest.current;
    if (!path) return;
    try {
      const data = await admin<T>(path);
      if (ticket === latest.current) setState({ path, data, error: '', failure: null });
    } catch (e) {
      if (ticket === latest.current) setState((p) => ({ path, data: p.path === path ? p.data : null, error: errorText(e), failure: e }));
    }
  }, [path]);
  useEffect(() => { void reload(); }, [reload]);
  return { data: state.data, error: state.path === path ? state.error : '', failure: state.failure, loading: path !== null && state.path !== path, reload };
}

/** Runs a write, reports the result as a toast, and says whether it worked. */
export function useAction() {
  const toast = useAdminToast();
  const [busy, setBusy] = useState(false);
  const run = useCallback(async (fn: () => Promise<unknown>, done?: string): Promise<boolean> => {
    setBusy(true);
    try { await fn(); if (done) toast.success(done); return true; } catch (e) { toast.error(errorText(e)); return false; } finally { setBusy(false); }
  }, [toast]);
  return { run, busy };
}
