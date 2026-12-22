'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { useAdminI18n } from '../i18n';

/** A failed load, with a retry button. */
export function LoadError({ text, onRetry }: { text: string; onRetry?: () => void }) {
  const { m } = useAdminI18n();
  return <div role="alert"><Banner status="error" title={m.common.loadError} description={text} endContent={onRetry ? <Button label={m.common.retry} size="sm" onClick={onRetry} /> : undefined} /></div>;
}

/** Placeholder rows while a table loads, shaped like the dense admin rows. */
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3 p-4" aria-hidden>
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} index={i} height={20} />)}
    </div>
  );
}
