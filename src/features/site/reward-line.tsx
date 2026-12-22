import { Avatar } from '@astryxdesign/core/Avatar';
import { Center } from '@astryxdesign/core/Center';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import type { ComponentType, SVGProps } from 'react';
import type { Messages } from '@/lib/i18n';
import type { RewardCategory } from '@/shared/api/contracts/public';
import { Boxes, Coins, Gem, Gift, Shirt, Sparkles, Ticket, Zap } from '@/ui/icons/lucide';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** A quiet icon per reward kind for items the backend has no picture of (docs/FRONTEND.md 2b.1). */
export const REWARD_ICON: Record<RewardCategory, Icon> = {
  premium_currency: Gem,
  currency: Coins,
  gacha_ticket: Ticket,
  material: Boxes,
  exp: Sparkles,
  stamina: Zap,
  cosmetic: Shirt,
  other: Gift,
};

export const categoryLabel = (c: RewardCategory, m: Messages) => m[`cat_${c}` as keyof Messages];

/** A reward as the page shows it; worked out on the server (see code-row). */
export interface RewardView { name: string; qty: string | null; category: RewardCategory | null; iconUrl: string | null }

/** "[icon] Nguyên Thạch ×60": the item's own picture when the backend has one, plain text, no colour. */
export function RewardLine({ reward, isMuted = false }: { reward: RewardView; isMuted?: boolean }) {
  const IconCmp = reward.category ? REWARD_ICON[reward.category] : Gift;
  return (
    <HStack gap={2} align="center">
      {reward.iconUrl
        ? <Avatar src={reward.iconUrl} name={reward.name} alt="" shape="rounded" size={24} tooltip={false} />
        : <Center width={24} height={24}><IconCmp className="size-4" aria-hidden /></Center>}
      <Text color={isMuted ? 'secondary' : 'primary'}>
        {reward.name}{reward.qty && <Text weight="semibold" hasTabularNumbers color={isMuted ? 'secondary' : 'primary'}>{` ×${reward.qty}`}</Text>}
      </Text>
    </HStack>
  );
}
