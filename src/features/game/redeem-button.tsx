'use client';

import { Button } from '@astryxdesign/core/Button';
import { redeemClick } from '@/features/site/redeem-click';
import { ExternalLink } from '@/ui/icons/lucide';

/** The game page's main action: opens the official redeem page in a new tab and records the click. */
export function RedeemButton({ label, href, gameSlug, locale }: { label: string; href: string; gameSlug: string; locale: string }) {
  return <Button label={label} href={href} target="_blank" rel="noopener nofollow" variant="primary" width="100%" onClick={() => redeemClick({ gameSlug, locale })} endContent={<ExternalLink className="size-4" aria-hidden />} />;
}
