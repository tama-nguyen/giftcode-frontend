'use client';

import { Button } from '@astryxdesign/core/Button';
import { track } from '@/lib/client';
import { ExternalLink } from '@/ui/icons/lucide';

/** The official redeem page, in a new tab; counted as a redeem click. */
export function RedeemLink({ href, label, gameSlug, locale, variant = 'secondary' }: { href: string; label: string; gameSlug: string; locale: string; variant?: 'primary' | 'secondary' }) {
  return <span onClickCapture={() => track({ type: 'redeem_click', gameSlug, locale })}><Button label={label} href={href} target="_blank" rel="noopener nofollow" variant={variant} endContent={<ExternalLink className="size-4" aria-hidden />} /></span>;
}
