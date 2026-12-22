import Image from 'next/image';
import type { ComponentType, SVGProps } from 'react';
import type { Messages } from '@/lib/i18n';
import type { RewardCategory } from '@/shared/api/contracts/public';
import { Boxes, Coins, Gem, Gift, Shirt, Sparkles, Ticket, Zap } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** One tint and one icon per reward kind, so a glance tells gems from materials. Unknown kinds stay neutral. */
export const CATEGORY_STYLE: Record<RewardCategory, { tint: string; icon: Icon }> = {
  premium_currency: { tint: 'bg-tint-violet', icon: Gem },
  currency: { tint: 'bg-tint-amber', icon: Coins },
  gacha_ticket: { tint: 'bg-tint-rose', icon: Ticket },
  material: { tint: 'bg-tint-sky', icon: Boxes },
  exp: { tint: 'bg-tint-mint', icon: Sparkles },
  stamina: { tint: 'bg-tint-mint', icon: Zap },
  cosmetic: { tint: 'bg-tint-rose', icon: Shirt },
  other: { tint: 'bg-surface-sunken', icon: Gift },
};

export const categoryLabel = (c: RewardCategory, m: Messages) => m[`cat_${c}` as keyof Messages];

/** "💎 Primogem ×60": the item's own icon when the backend has one, else the kind's icon, else a gift. */
export function RewardChip({ name, qty, category, iconUrl, m, muted = false }: { name: string; qty: string | null; category: RewardCategory | null; iconUrl: string | null; m: Messages; muted?: boolean }) {
  const style = category ? CATEGORY_STYLE[category] : null;
  const IconCmp = style?.icon ?? Gift;
  return (
    <li className={cn('inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-small font-semibold', muted ? 'bg-surface-sunken text-fg-muted' : (style?.tint ?? 'bg-tint-amber'))} title={category ? categoryLabel(category, m) : undefined}>
      <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-surface/70">
        {iconUrl
          ? <Image unoptimized src={iconUrl} alt="" width={24} height={24} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="size-6 object-cover" />
          : <IconCmp className="size-3.5" aria-hidden />}
      </span>
      <span className="truncate">{name}</span>
      {qty && <span className="shrink-0 font-mono tabular-nums">{qty}</span>}
    </li>
  );
}
