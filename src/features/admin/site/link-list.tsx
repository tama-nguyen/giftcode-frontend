'use client';

import { Button } from '@astryxdesign/core/Button';
import { createReorderable } from '@astryxdesign/core';
import { List, ListItem } from '@astryxdesign/core/List';
import { HStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import type { NavLink } from '@/shared/api/admin/navigation';
import { PencilLine, Trash2 } from '@/ui/icons/lucide';
import { useSiteCopy } from './copy';
import { placed } from './navigation-rules';

type Props = { label: string; links: NavLink[]; nameOf: (l: NavLink) => string; isRequired: (l: NavLink) => boolean; canRemove: (l: NavLink) => boolean; onChange: (links: NavLink[]) => void; onEdit: (l: NavLink) => void };

/** Menu links in order: drag by the handle (or use the arrow keys on it), switch, rename, remove. A required link cannot be hidden. */
export function LinkList({ label, links, nameOf, isRequired, canRemove, onChange, onEdit }: Props) {
  const c = useSiteCopy().menus;
  const reorderable = createReorderable({ onReorder: ({ key, to }) => onChange(placed(links, String(key), to)), handle: { placement: 'start' } });
  return (
    <List aria-label={label} reorderable={reorderable} density="compact" hasDividers>
      {links.map((l) => {
        const name = nameOf(l);
        const required = isRequired(l);
        // a renamed built-in entry still says which page it opens
        const builtIn = l.key && c.kind[l.key] !== name ? c.kind[l.key] : undefined;
        return (
          <ListItem key={l.id} itemKey={l.id} label={name} description={l.key ? (required ? c.required : builtIn) : l.url}
            endContent={(
              <HStack gap={1} vAlign="center">
                <Switch label={c.show(name)} isLabelHidden size="sm" value={l.enabled} isDisabled={required && l.enabled} onChange={(enabled) => onChange(links.map((x) => (x.id === l.id ? { ...x, enabled } : x)))} />
                <Button label={c.edit(name)} isIconOnly size="sm" variant="ghost" icon={<PencilLine />} onClick={() => onEdit(l)} />
                {canRemove(l) && <Button label={c.remove(name)} isIconOnly size="sm" variant="ghost" icon={<Trash2 />} onClick={() => onChange(links.filter((x) => x.id !== l.id))} />}
              </HStack>
            )} />
        );
      })}
    </List>
  );
}
