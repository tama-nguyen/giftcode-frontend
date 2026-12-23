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

/**
 * Loads with a typed reader (from src/shared/api/admin/*) on mount and whenever `key` changes; `null` skips.
 * Same guard as useAdmin: a slow older answer never overwrites a newer one.
 */
export function useAdminQuery<T>(key: unknown[] | null, load: () => Promise<T>) {
  const id = key === null ? null : JSON.stringify(key);
  const loader = useRef(load);
  loader.current = load;
  const [state, setState] = useState<{ id: string | null; data: T | null; error: string; failure: unknown }>({ id: null, data: null, error: '', failure: null });
  const latest = useRef(0);
  const reload = useCallback(async () => {
    const ticket = ++latest.current;
    if (id === null) return;
    try {
      const data = await loader.current();
      if (ticket === latest.current) setState({ id, data, error: '', failure: null });
    } catch (e) {
      if (ticket === latest.current) setState((p) => ({ id, data: p.id === id ? p.data : null, error: errorText(e), failure: e }));
    }
  }, [id]);
  useEffect(() => { void reload(); }, [reload]);
  return { data: state.data, error: state.id === id ? state.error : '', failure: state.failure, loading: id !== null && state.id !== id, reload };
}
