import { ArrowUpRight } from '@/ui/icons/lucide';
import type { AdPlacement, AdsData } from '@/shared/api/public/catalog';
import { cn } from '@/ui/lib/cn';
import { env } from '@/lib/env';
import type { Messages } from '@/lib/i18n';
import { AdsenseUnit } from './adsense-unit';
import { configText, partnerView } from './partner-view';

/**
 * Renders only when the owner has ads on globally AND enabled a placement with this key. The vertical margin is part of
 * the slot: at least 40px to whatever is next to it, so an ad never sits near a copy button.
 */
export function AdSlot({ ads, slotKey, m, variant = 'inline', className }: { ads: AdsData; slotKey: string; m: Messages; variant?: 'inline' | 'desktop'; className?: string }) {
  const p = ads.enabled ? ads.placements.find((x) => x.slotKey === slotKey) : undefined;
  if (!p) return null;
  const box = cn(variant === 'inline' ? 'my-10' : 'max-xl:hidden', className);
  if (p.provider !== 'adsense') return <PartnerCard placement={p} m={m} className={box} />;
  const unit = configText(p.config['slotId'], 30);
  if (!env.adsenseClient || !unit) return null;
  return (
    <aside data-ad-unit={variant} data-slot={slotKey} aria-label={m.ads} className={cn('overflow-hidden', box)}>
      <p className="mb-2 text-center text-meta font-semibold text-fg-subtle">{m.ads}</p>
      <AdsenseUnit client={env.adsenseClient} slot={unit} height={variant === 'desktop' ? 600 : 250} />
    </aside>
  );
}

/** A sponsor or affiliate link the owner typed in. First party, no script, no cookie, so it does not wait for consent. */
function PartnerCard({ placement, m, className }: { placement: AdPlacement; m: Messages; className?: string }) {
  const v = partnerView(placement, m);
  if (!v) return null;
  return (
    <aside data-slot={placement.slotKey} aria-label={v.label} className={className}>
      <a href={v.href} target="_blank" rel="sponsored nofollow noopener" className="group flex items-center gap-4 rounded-card border bg-canvas p-5 transition-colors hover:border-border-strong">
        <span className="min-w-0 flex-1">
          <span className="text-meta font-semibold text-fg-subtle">{v.label}</span>
          <span className="mt-0.5 block font-bold">{v.title}</span>
          {v.text && <span className="mt-1 block text-body text-fg-muted">{v.text}</span>}
        </span>
        <ArrowUpRight className="size-5 shrink-0 text-fg-subtle group-hover:text-fg" aria-hidden />
      </a>
    </aside>
  );
}
