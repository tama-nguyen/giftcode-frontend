'use client';

import { useEffect } from 'react';

const listeners = new Set<() => void>();

/** Call after a write that can change what waits in the review queue; every mounted counter reads it again. */
export const refreshReviewCount = () => listeners.forEach((listener) => listener());

export function onReviewCountRefresh(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useReviewCountRefresh(reload: () => Promise<unknown>) {
  useEffect(() => onReviewCountRefresh(() => { void reload(); }), [reload]);
}
