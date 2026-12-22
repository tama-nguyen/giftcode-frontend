import Image from 'next/image';
import type { CSSProperties } from 'react';
import { accentFor } from '@/lib/accent';
import { cn } from '@/ui/lib/cn';

export type IconSource = { slug: string; name: string; iconUrl?: string | null; coverUrl?: string | null; accentColor?: string | null };

/**
 * Square game icon. The initial on the game's own colour sits behind the picture, so a missing or
 * broken remote image still leaves a proper tile. Decorative: the name is always written next to it.
 */
export function GameIcon({ game, px, className, eager = false }: { game: IconSource; px: number; className?: string; eager?: boolean }) {
  const src = game.iconUrl ?? game.coverUrl;
  return (
    <span
      aria-hidden
      style={{ '--accent': accentFor(game.slug, game.accentColor), backgroundImage: 'radial-gradient(120% 90% at 20% 10%, color-mix(in oklab, var(--accent) 65%, var(--on-overlay)), var(--accent) 55%, color-mix(in oklab, var(--accent) 70%, var(--fg)))', containerType: 'inline-size' } as CSSProperties}
      className={cn('relative grid shrink-0 place-items-center overflow-hidden rounded-[22%] font-bold uppercase text-on-overlay', className)}
    >
      <span className="leading-none" style={{ fontSize: '42cqw' }}>{game.name.trim().charAt(0)}</span>
      {src && (
        <Image unoptimized src={src} alt="" width={px} height={px} loading={eager ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 size-full object-cover" />
      )}
      <span className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-border" />
    </span>
  );
}
