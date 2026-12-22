'use client';

import { useToast } from '@astryxdesign/core/Toast';
import { useMemo } from 'react';

/** Admin toasts through the Astryx viewport: a short confirmation, or an error that stays longer. */
export function useAdminToast() {
  const showToast = useToast();
  return useMemo(
    () => ({
      success: (body: string) => showToast({ body, type: 'info', autoHideDuration: 4000 }),
      error: (body: string) => showToast({ body, type: 'error', autoHideDuration: 9000 }),
    }),
    [showToast],
  );
}
