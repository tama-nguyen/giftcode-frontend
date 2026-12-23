import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { MediaTheme } from '@astryxdesign/core/theme';
import { VStack } from '@astryxdesign/core/VStack';
import Image from 'next/image';
import type { SlideView } from './types';

/** One banner: the art full bleed, with the words over a dark fade at the bottom. */
export function SpotlightSlideView({ slide, isEager }: { slide: SlideView; isEager: boolean }) {
  const external = slide.ctaUrl?.startsWith('https://');
  return (
    <Card padding={0} variant="muted" height="100%">
      <div className="relative aspect-square sm:aspect-video lg:aspect-auto lg:h-full lg:min-h-96 xl:aspect-video">
        <Image unoptimized src={slide.imageUrl} alt="" fill sizes="(max-width: 1024px) 100vw, 860px" loading={isEager ? 'eager' : 'lazy'} fetchPriority={isEager ? 'high' : 'auto'} referrerPolicy="no-referrer" className="object-cover" />
        <div className="media-scrim absolute inset-0 flex flex-col justify-end p-4 sm:p-6 lg:p-8">
          <VStack gap={3} align="start" className="max-w-xl">
            <MediaTheme mode="dark">
              <VStack gap={2} align="start">
                {slide.logoUrl && <Image unoptimized src={slide.logoUrl} alt="" width={240} height={80} referrerPolicy="no-referrer" className="h-12 w-auto max-w-48 object-contain object-left sm:h-16 sm:max-w-60" />}
                {slide.kicker && <Text type="supporting" color="primary" weight="semibold">{slide.kicker}</Text>}
                {slide.title && <Heading level={2} maxLines={2}>{slide.title}</Heading>}
                {slide.description && <Text maxLines={2}>{slide.description}</Text>}
              </VStack>
            </MediaTheme>
            {/* outside the dark media context, so the button keeps the brand colours */}
            {(slide.ctaUrl || slide.codes) && (
              <HStack gap={3} align="center" wrap="wrap">
                {slide.ctaUrl && <Button label={slide.cta} href={slide.ctaUrl} variant="primary" size="lg" target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} />}
                {slide.codes && <Badge variant="success" label={slide.codes} />}
              </HStack>
            )}
          </VStack>
        </div>
      </div>
    </Card>
  );
}
