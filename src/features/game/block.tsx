import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { VStack } from '@astryxdesign/core/VStack';
import type { ReactNode } from 'react';

/** A titled block of the game page's main column: a level-2 heading over the same Card the code cards use, linkable by anchor. */
export const Block = ({ id, title, anchor, children }: { id: string; title: string; anchor?: string; children: ReactNode }) => (
  <VStack as="section" aria-labelledby={id} id={anchor} gap={3} className="scroll-mt-20">
    <Heading level={2} id={id}>{title}</Heading>
    <Card padding={4}>{children}</Card>
  </VStack>
);
