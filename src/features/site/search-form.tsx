import type { Locale, Messages } from '@/lib/i18n';
import { Search } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';

/** Plain GET form: works before and without JavaScript, which is why it is not an Astryx TextInput. */
export function SearchForm({ locale, m, className }: { locale: Locale; m: Messages; className?: string }) {
  return (
    <form action={`/${locale}/search`} method="get" role="search" className={cn('flex h-12 items-center gap-2 rounded-full border border-border-strong bg-surface pl-4 pr-1 shadow-raised focus-within:border-brand focus-within:ring-2 focus-within:ring-ring sm:h-14 sm:pl-5 sm:pr-1.5', className)}>
      <Search className="size-5 shrink-0 text-fg-subtle" aria-hidden />
      <input type="search" name="q" placeholder={m.heroSearch} aria-label={m.searchTitle} maxLength={80} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-fg-subtle" />
      <button type="submit" className="h-10 rounded-full bg-brand px-4 text-body font-semibold text-on-brand transition-colors duration-fast hover:bg-brand/90 sm:h-11 sm:px-6 sm:text-base">{m.searchBtn}</button>
    </form>
  );
}
