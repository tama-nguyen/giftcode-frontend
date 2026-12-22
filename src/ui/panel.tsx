import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import type { ReactNode } from 'react';
import { cn } from '@/ui/lib/cn';

type PanelProps = {
  title?: ReactNode; subtitle?: ReactNode; actions?: ReactNode; children: ReactNode; footer?: ReactNode;
  /** Tables and lists run edge to edge under a divider; anything else gets the card's inner padding. */
  flush?: boolean; className?: string; id?: string;
};

/**
 * One block of a page, as the TableCard of the Astryx dashboard template: an Astryx Card with a
 * heading, one supporting line and the block's actions over its body, and an optional footer.
 * Every admin block uses it, so blocks look alike from page to page.
 */
export function Panel({ title, subtitle, actions, children, footer, flush = false, className, id }: PanelProps) {
  const headingId = id ? `${id}-title` : undefined;
  const hasHeader = !!(title || actions);
  return (
    <VStack as="section" aria-labelledby={headingId} className={cn('min-w-0', className)}>
      <Card padding={0} height="100%">
        <VStack height="100%">
          {hasHeader && (
            <HStack gap={3} vAlign="start" wrap="wrap" paddingInline={5} paddingBlockStart={4} paddingBlockEnd={flush ? 3 : 0}>
              <StackItem size="fill">
                <VStack gap={0.5}>
                  {title && <Heading level={4} accessibilityLevel={3} id={headingId}>{title}</Heading>}
                  {subtitle && <Text type="supporting" color="secondary">{subtitle}</Text>}
                </VStack>
              </StackItem>
              {actions && <HStack gap={2} vAlign="center" wrap="wrap">{actions}</HStack>}
            </HStack>
          )}
          {flush ? <>{hasHeader && <Divider />}<VStack className="min-w-0">{children}</VStack></> : <VStack gap={4} padding={5}>{children}</VStack>}
          {footer && <><Divider /><HStack gap={3} vAlign="center" hAlign="between" wrap="wrap" paddingInline={5} paddingBlock={3}>{footer}</HStack></>}
        </VStack>
      </Card>
    </VStack>
  );
}
