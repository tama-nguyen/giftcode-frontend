import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { ReactNode } from 'react';
import { ArrowRight } from '@/ui/icons/lucide';

/**
 * A titled band on a public page. Every page uses the same heading row (title, one line of support,
 * an optional "view all" on the right), so the site reads as one system. `tone` is kept for callers;
 * bands are no longer tinted.
 */
export function Section({ id, title, subtitle, more, children }: {
  id: string; eyebrow?: string; title: string; subtitle?: string; more?: { href: string; label: string }; tone?: 'plain' | 'tint'; children: ReactNode; className?: string;
}) {
  return (
    <section aria-labelledby={id} className="py-6 sm:py-8">
      <div className="shell">
        <VStack gap={4}>
          {/* "view all" stays on the title's row at every width; the subtitle wraps under the title */}
          <HStack gap={3} align="start" justify="between">
            <VStack gap={1} className="min-w-0 flex-1">
              <Heading level={2} id={id}>{title}</Heading>
              {subtitle && <Text color="secondary">{subtitle}</Text>}
            </VStack>
            {more && <span className="shrink-0"><Button label={more.label} href={more.href} variant="ghost" size="sm" endContent={<ArrowRight className="size-4" aria-hidden />} /></span>}
          </HStack>
          {children}
        </VStack>
      </div>
    </section>
  );
}

/** The first block of a page: its one h1, one line of support, then optional controls. */
export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <header className="pb-4 pt-6 sm:pt-8">
      <VStack gap={2}>
        <Heading level={1}>{title}</Heading>
        {subtitle && <Text color="secondary">{subtitle}</Text>}
        {children}
      </VStack>
    </header>
  );
}
