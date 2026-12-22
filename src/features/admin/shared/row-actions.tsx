'use client';

import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { Icon } from '@astryxdesign/core/Icon';
import { HStack } from '@astryxdesign/core/Stack';
import type { ComponentProps, ReactNode } from 'react';
import { Ellipsis } from '@/ui/icons/lucide';

type MenuItems = ComponentProps<typeof DropdownMenu>['items'];

/**
 * The end of every table row: at most the row's main actions as icon buttons (approve, edit, run),
 * then everything else in one "…" menu.
 */
export function RowActions({ label, children, menu, isDisabled }: { label: string; children?: ReactNode; menu?: MenuItems; isDisabled?: boolean }) {
  return (
    <HStack gap={1} vAlign="center" hAlign="end">
      {children}
      {menu && menu.length > 0 && (
        <DropdownMenu
          alignment="end"
          hasChevron={false}
          button={{ label: `Thao tác với ${label}`, variant: 'ghost', size: 'sm', isIconOnly: true, isDisabled, icon: <Icon icon={Ellipsis} /> }}
          items={menu}
        />
      )}
    </HStack>
  );
}
