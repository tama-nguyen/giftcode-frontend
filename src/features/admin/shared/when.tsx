'use client';

import { Tooltip } from '@astryxdesign/core/Tooltip';
import { useAdminI18n, relative } from '../i18n';
import { dateTime } from '../labels';

/** A relative time ("5 phút trước") with the absolute date and time in a tooltip and the <time> element. */
export function When({ iso, empty }: { iso: string | null | undefined; empty?: string }) {
  const { m } = useAdminI18n();
  if (!iso) return <span className="text-fg-subtle">{empty ?? m.common.never}</span>;
  return (
    <Tooltip content={dateTime(iso)}>
      <time dateTime={iso} tabIndex={0} className="whitespace-nowrap tabular-nums">{relative(m, iso)}</time>
    </Tooltip>
  );
}
