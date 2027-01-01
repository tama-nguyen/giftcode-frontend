import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Messages } from '@/lib/i18n';
import type { OfficialChannel } from '@/shared/api/contracts/public';
import { Block } from './block';
import { channelLabel, regionLabel, shortUrl } from './model/channels';

/** Where the game itself posts codes, primary channels first. The pages our codes were found on are never listed. */
export function OfficialChannels({ channels, m }: { channels: OfficialChannel[]; m: Messages }) {
  if (channels.length === 0) return null;
  return (
    <Block id="channels-title" anchor="channels" title={m.channelsTitle}>
      <List density="compact" edge="flush">
        {channels.map((c) => (
          <ListItem
            key={`${c.platform} ${c.url}`}
            label={
              <VStack gap={0.5} className="wrap-anywhere">
                <Text weight="semibold">{[channelLabel(c.platform, m), regionLabel(c.region, m)].filter(Boolean).join(' · ')}</Text>
                <Link href={c.url} isExternalLink rel="nofollow noopener noreferrer" newTabLabel={m.opensNewTab}>{shortUrl(c.url)}</Link>
              </VStack>
            }
          />
        ))}
      </List>
    </Block>
  );
}
