import { Clock } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';
import { daysUntil, formatDate } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';

/** Expiry date; in the last three days it also says how close it is, in the warning colour. */
export function Expiry({ iso, live, locale, m }: { iso: string | null; live: boolean; locale: Locale; m: Messages }) {
  if (!iso) return null;
  const d = daysUntil(iso);
  const soon = live && d !== null && d >= 0 && d <= 3;
  const near = d === 0 ? m.today : d === 1 ? m.tomorrow : fill(m.inDays, { n: d ?? 0 });
  return (
    <span className={cn('inline-flex items-center gap-1.5', soon && 'font-semibold text-warning')}>
      <Clock className="size-3.5 shrink-0" aria-hidden />{m.expires}: {formatDate(iso, locale)}{soon && ` (${near})`}
    </span>
  );
}
