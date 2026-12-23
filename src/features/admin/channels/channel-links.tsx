'use client';

import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import type { Channel } from '@/shared/api/admin/channels';

/** Brand names stay as they are; the rest is Vietnamese. */
export const PLATFORM_LABEL: Record<string, string> = {
  x: 'X', facebook: 'Facebook', discord: 'Discord', official_site: 'Web', roblox_group: 'Roblox group',
  roblox_description: 'Roblox', youtube: 'YouTube', tiktok: 'TikTok', other: 'Khác',
};

const label = (c: Channel) => `${PLATFORM_LABEL[c.platform] ?? c.platform}${c.region !== 'global' ? ` ${c.region.toUpperCase()}` : ''}`;

/**
 * One small link button per channel, opening in a new tab. The primary channel is the filled one;
 * the tooltip shows the address and whether it needs a login.
 */
export function ChannelLinks({ channels, gameName }: { channels: Channel[]; gameName: string }) {
  if (!channels.length) return <Text color="secondary">Chưa có kênh</Text>;
  return (
    <HStack gap={1} wrap="wrap">
      {channels.map((c) => (
        <Button
          key={c.id}
          label={label(c)}
          aria-label={`Mở ${label(c)} của ${gameName}`}
          size="sm"
          variant={c.isPrimary ? 'secondary' : 'ghost'}
          href={c.url}
          target="_blank"
          rel="noopener noreferrer"
          tooltip={`${c.isPrimary ? 'Kênh chính · ' : ''}${c.access === 'login_required' ? 'Cần đăng nhập · ' : ''}${c.url}`}
        />
      ))}
    </HStack>
  );
}
