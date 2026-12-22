import { Button } from '@astryxdesign/core/Button';
import { t, type Locale } from '@/lib/i18n';

export function NotFoundView({ locale }: { locale: Locale }) {
  const m = t(locale);
  return (
    <div className="shell flex flex-col items-center py-20 text-center sm:py-28">
      <p aria-hidden className="rounded-control border border-dashed border-brand bg-brand-subtle px-6 py-3 font-mono text-display font-bold text-fg-brand">404</p>
      <h1 className="mt-6 text-title font-bold tracking-tight sm:text-display">{m.notFound}</h1>
      <p className="mt-2 text-base text-fg-muted">{m.notFoundSub}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <Button label={m.home} href={`/${locale}`} variant="primary" size="lg" />
        <Button label={m.allGames} href={`/${locale}/games`} variant="secondary" size="lg" />
      </div>
    </div>
  );
}
