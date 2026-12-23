'use client';

import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Overlay } from '@astryxdesign/core/Overlay';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { MediaTheme } from '@astryxdesign/core/theme';
import type { SpotlightInput, SiteLocale } from '@/shared/api/admin/site';
import { useSiteCopy } from './copy';
import { validImageUrl } from './rules';

/** Roughly how the slide looks as the home page hero: art, then logo, lines and button over a scrim. */
export function SlidePreview({ slide, locale, fallbackTitle }: { slide: SpotlightInput; locale: SiteLocale; fallbackTitle: string }) {
  const c = useSiteCopy();
  const other: SiteLocale = locale === 'vi' ? 'en' : 'vi';
  const text = (field: keyof SpotlightInput['texts']['vi']) => slide.texts[locale][field] || slide.texts[other][field];
  const shown = (url: string) => !!url.trim() && validImageUrl(url);
  return (
    <Card padding={0} variant="muted">
      <Overlay
        position="bottom"
        align="start"
        content={
          <MediaTheme mode="dark">
            <VStack gap={1} hAlign="start" padding={4}>
              {shown(slide.logoUrl) && (
                // eslint-disable-next-line @next/next/no-img-element -- preview of an uploaded or external image
                <img src={slide.logoUrl.trim()} alt="" referrerPolicy="no-referrer" className="max-h-12 max-w-40 object-contain" />
              )}
              {text('kicker') && <Text type="supporting" weight="semibold" maxLines={1}>{text('kicker')}</Text>}
              <Text size="2xl" weight="bold" maxLines={1}>{text('title') || fallbackTitle}</Text>
              {text('description') && <Text type="supporting" maxLines={2}>{text('description')}</Text>}
              <HStack paddingBlockStart={1}><Button label={text('ctaLabel') || c.dialog.defaultCta} size="sm" variant="secondary" /></HStack>
            </VStack>
          </MediaTheme>
        }
      >
        <AspectRatio ratio={16 / 7} fit={shown(slide.imageUrl) ? 'cover' : 'center'}>
          {shown(slide.imageUrl) ? (
            // eslint-disable-next-line @next/next/no-img-element -- preview of an uploaded or external image
            <img src={slide.imageUrl.trim()} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
          ) : (
            <Text type="supporting" color="secondary">{c.image.none}</Text>
          )}
        </AspectRatio>
      </Overlay>
    </Card>
  );
}
