'use client';

import { useToast } from '@astryxdesign/core/Toast';
import type { ReactNode } from 'react';
import { useMemo } from 'react';

/** Admin toasts through the Astryx viewport: a short confirmation, or an error that stays longer. */
export function useAdminToast() {
  const showToast = useToast();
  return useMemo(
    () => ({
      /** `action` is a button such as Undo; the toast then stays long enough to reach it. */
      success: (body: string, action?: ReactNode) => showToast({ body, type: 'info', autoHideDuration: action ? 9000 : 4000, endContent: action }),
      error: (body: string) => showToast({ body, type: 'error', autoHideDuration: 9000 }),
    }),
    [showToast],
  );
}
