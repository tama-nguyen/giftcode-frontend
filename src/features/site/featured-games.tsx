'use client';

import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { MediaTheme } from '@astryxdesign/core/theme';
import { VStack } from '@astryxdesign/core/VStack';
import { useEffect, useState } from 'react';
import type { GameCardView } from '@/entities/game/model/game-card';
import { GameCover } from './game-cover';

const ROTATE_MS = 6000;
const meta = (g: GameCardView) => [g.genre, g.developer].filter(Boolean).join(' · ');

/**
 * The home page's lead block, as TapTap opens (docs/FRONTEND.md 2b.1): one game's art large with its
 * name and live-code count over a dark scrim, and a grey panel listing the hot games beside it. The
 * panel's highlighted row is the one shown large; pointing at a row shows it, and the block moves on
 * by itself every few seconds unless the pointer is on it or the reader asked for less motion.
 */
export function FeaturedGames({ games, locale, labels }: { games: GameCardView[]; locale: string; labels: { liveCodes: string } }) {
  const list = games.slice(0, 5);
  const [active, setActive] = useState(0);
  const [isPaused, setPaused] = useState(false);
  useEffect(() => {
    if (isPaused || list.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setActive((i) => (i + 1) % list.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [isPaused, list.length]);
  const lead = list[active];
  if (!lead) return null;
  const href = (g: GameCardView) => `/${locale}/games/${g.slug}/codes`;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <ClickableCard label={lead.name} href={href(lead)} padding={0} variant="transparent">
        <span className="relative block">
          <GameCover game={lead} sizes="(max-width: 1024px) 100vw, 860px" isEager />
          <span className="media-scrim absolute inset-x-0 bottom-0 block p-4 sm:p-6">
            <MediaTheme mode="dark">
              <HStack gap={4} align="end" justify="between">
                <VStack gap={1} className="min-w-0">
                  <Text size="2xl" weight="bold" maxLines={1}>{lead.name}</Text>
                  {meta(lead) && <Text weight="medium" maxLines={1}>{meta(lead)}</Text>}
                </VStack>
                {lead.activeCodeCount > 0 && (
                  <VStack gap={0} align="end" className="shrink-0">
                    <Text size="4xl" weight="bold" hasTabularNumbers>{String(lead.activeCodeCount)}</Text>
                    <Text type="supporting" weight="medium">{labels.liveCodes}</Text>
                  </VStack>
                )}
              </HStack>
            </MediaTheme>
          </span>
        </span>
      </ClickableCard>

      <Card variant="muted" padding={2}>
        <VStack gap={1}>
          {list.map((g, i) => (
            <span key={g.slug} className="block" onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
              <ClickableCard label={g.name} href={href(g)} padding={2} variant={i === active ? 'default' : 'transparent'}>
                <HStack gap={3} align="center">
                  <span className="block w-28 shrink-0 sm:w-32"><GameCover game={g} sizes="128px" /></span>
                  <VStack gap={0.5} className="min-w-0 flex-1">
                    <Text weight="semibold" size="base" maxLines={1}>{g.name}</Text>
                    {meta(g) && <Text type="supporting" maxLines={1}>{meta(g)}</Text>}
                    {g.activeCodeCount > 0 && <Text type="supporting" color="accent" weight="semibold" hasTabularNumbers>{`${g.activeCodeCount} ${labels.liveCodes}`}</Text>}
                  </VStack>
                </HStack>
              </ClickableCard>
            </span>
          ))}
        </VStack>
      </Card>
    </div>
  );
}
