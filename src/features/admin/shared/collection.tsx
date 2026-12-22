import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { TextInput } from '@astryxdesign/core/TextInput';
import type { ReactNode } from 'react';
import { Search } from '@/ui/icons/lucide';

/**
 * The frame every admin list uses: the filter bar, the Astryx Table, and a footer with the count and
 * pager, all in one Card. The table box scrolls on a phone; the page itself never scrolls sideways.
 */
export function Collection({ toolbar, children, footer, label }: { toolbar?: ReactNode; children: ReactNode; footer?: ReactNode; label?: string }) {
  return (
    <VStack as="section" aria-label={label} className="min-w-0">
      <Card padding={0}>
        {toolbar && <><VStack padding={4}>{toolbar}</VStack><Divider /></>}
        <VStack className="sticky-table min-w-0">{children}</VStack>
        {footer && <><Divider /><HStack gap={3} vAlign="center" hAlign="between" wrap="wrap" paddingInline={4} paddingBlock={3}>{footer}</HStack></>}
      </Card>
    </VStack>
  );
}

/**
 * One filter row for every list: the search grows, the other filters keep a fixed width and come
 * after it, then anything else (a switch, the sort menu). Labels are hidden; placeholders say what
 * each control filters. Filters apply as they change, so there is no submit button.
 */
export function FilterBar({ label, search, children }: { label: string; search?: { value: string; onChange: (v: string) => void; placeholder: string }; children?: ReactNode }) {
  return (
    <HStack as="search" aria-label={label} wrap="wrap" gap={2} vAlign="center">
      {search && (
        <StackItem size="fill" className="min-w-56">
          <TextInput label={search.placeholder} isLabelHidden type="search" value={search.value} onChange={search.onChange} placeholder={search.placeholder} startIcon={Search} />
        </StackItem>
      )}
      {children}
    </HStack>
  );
}
