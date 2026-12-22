import { Heading } from '@astryxdesign/core/Heading';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import type { ReactNode } from 'react';

/**
 * The top of every admin page, as in the Astryx table template: the page title (the only h1),
 * one supporting line and the page's main actions. Breadcrumbs live in the top bar, not here.
 */
export function PageHeader({ title, description, actions, meta }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; meta?: ReactNode }) {
  return (
    <HStack as="header" wrap="wrap" gap={3} vAlign="end" paddingBlockEnd={6}>
      <StackItem size="fill">
        <VStack gap={1}>
          <Heading level={1}>{title}</Heading>
          {description && <Text type="supporting" color="secondary">{description}</Text>}
          {meta && <HStack wrap="wrap" gap={2} vAlign="center">{meta}</HStack>}
        </VStack>
      </StackItem>
      {actions && <HStack wrap="wrap" gap={2} vAlign="center">{actions}</HStack>}
    </HStack>
  );
}
