'use client';

import { useCallback, useState } from 'react';

/**
 * The editable copy of something saved on the server. It follows the saved value when that changes
 * (after a save and reload), and says whether there is anything to save.
 */
export function useDraft<T>(saved: T) {
  const key = JSON.stringify(saved);
  const [state, setState] = useState({ key, value: saved });
  if (state.key !== key) setState({ key, value: saved });
  const value = state.key === key ? state.value : saved;
  const set = useCallback((next: (previous: T) => T) => setState((s) => ({ key: s.key, value: next(s.value) })), []);
  const patch = useCallback((part: Partial<T>) => set((previous) => ({ ...previous, ...part })), [set]);
  const reset = () => setState({ key, value: saved });
  return { value, set, patch, reset, dirty: JSON.stringify(value) !== key };
}
