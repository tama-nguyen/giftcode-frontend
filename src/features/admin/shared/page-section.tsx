import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { Children, Fragment, type ReactNode } from 'react';

/**
 * One group of a page, as the bands of the Astryx dashboard template: a heading, one supporting line
 * and the group's actions, then its blocks.
 */
export function PageSection({ title, description, actions, children, id }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; children: ReactNode; id?: string }) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <VStack as="section" aria-labelledby={headingId} gap={4} className="min-w-0">
      <HStack gap={3} vAlign="end" wrap="wrap">
        <StackItem size="fill">
          <VStack gap={0.5}>
            <Heading level={3} accessibilityLevel={2} id={headingId}>{title}</Heading>
            {description && <Text type="supporting" color="secondary">{description}</Text>}
          </VStack>
        </StackItem>
        {actions && <HStack gap={2} vAlign="center" wrap="wrap">{actions}</HStack>}
      </HStack>
      {children}
    </VStack>
  );
}

/** The groups of a page, one under another with a divider between, as in the dashboard and settings templates. */
export function PageSections({ children }: { children: ReactNode }) {
  const parts = Children.toArray(children).filter(Boolean);
  return (
    <VStack gap={8} className="min-w-0">
      {parts.map((p, i) => <Fragment key={i}>{i > 0 && <Divider />}{p}</Fragment>)}
    </VStack>
  );
}

/**
 * A settings group, as in the Astryx settings template: the name and what it does on the left, the
 * controls on the right. On a narrow screen the two stack.
 */
export function SettingsSection({ title, description, actions, children, id }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; children: ReactNode; id?: string }) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section aria-labelledby={headingId} className="grid min-w-0 gap-4 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
      <VStack gap={2}>
        <Heading level={3} accessibilityLevel={2} id={headingId}>{title}</Heading>
        {description && <Text type="supporting" color="secondary">{description}</Text>}
        {actions && <HStack gap={2} wrap="wrap" paddingBlockStart={2}>{actions}</HStack>}
      </VStack>
      <VStack gap={4} className="min-w-0">{children}</VStack>
    </section>
  );
}
