import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Card } from '@astryxdesign/core/Card';
import { Collapsible } from '@astryxdesign/core/Collapsible';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import Image from 'next/image';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import type { PublicGameDetail, RedeemImage } from '@/shared/api/contracts/public';
import { Block } from './block';
import { redeemSteps } from './model/redeem-steps';
import { RedeemButton } from './redeem-button';

/**
 * This game's own redeem steps (never a generic guide), closed by default but present in the HTML.
 * A game without instructions has no block.
 */
export function RedeemSteps({ g, locale, m }: { g: PublicGameDetail; locale: Locale; m: Messages }) {
  const steps = redeemSteps(g.redeemInstructions, g.redeemImages);
  if (steps.length === 0) return null;
  return (
    <Block id="redeem-title" anchor="redeem" title={fill(m.redeemTitle, { name: g.name })}>
      <Collapsible defaultIsOpen={false} trigger={<Text weight="semibold" hasTabularNumbers>{fill(m.redeemStepCount, { n: steps.length })}</Text>}>
        <VStack gap={3} className="pt-3">
          <List listStyle="decimal" density="compact">
            {steps.map((step, i) => (
              <ListItem
                key={i}
                label={
                  <VStack gap={2}>
                    <Text as="p" display="block" wordBreak="break-word">{step.text}</Text>
                    {step.image && <StepImage image={step.image} alt={step.text} />}
                  </VStack>
                }
              />
            ))}
          </List>
          {g.officialRedeemUrl && (
            <span className="w-full sm:w-auto sm:self-start">
              <RedeemButton label={m.officialRedeem} href={g.officialRedeemUrl} gameSlug={g.slug} locale={locale} />
            </span>
          )}
        </VStack>
      </Collapsible>
    </Block>
  );
}

/** Lazy, with its box reserved: by the stored size, or a 16:9 frame when the size is unknown. */
function StepImage({ image, alt }: { image: RedeemImage; alt: string }) {
  const { url, width, height } = image;
  if (width && height) return <Image unoptimized src={url} alt={alt} width={width} height={height} loading="lazy" referrerPolicy="no-referrer" className="h-auto max-w-full" />;
  return (
    <Card padding={0} variant="muted">
      <AspectRatio ratio={16 / 9}>
        <Image unoptimized src={url} alt={alt} fill sizes="(max-width: 1024px) 100vw, 860px" loading="lazy" referrerPolicy="no-referrer" className="object-contain" />
      </AspectRatio>
    </Card>
  );
}
