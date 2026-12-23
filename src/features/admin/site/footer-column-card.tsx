'use client';

import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import { useState } from 'react';
import type { NavColumn, NavLink } from '@/shared/api/admin/navigation';
import { ChevronDown, PencilLine, Plus, Trash2 } from '@/ui/icons/lucide';
import { useSiteCopy } from './copy';
import { LinkList } from './link-list';
import { NameDialog } from './name-dialog';
import { columnRequired, footerRequired, MAX_LINKS, pageLink, unusedPages } from './navigation-rules';

type Props = {
  column: NavColumn; name: string; footer: NavColumn[]; linkName: (l: NavLink) => string; isFirst: boolean; isLast: boolean;
  onChange: (column: NavColumn) => void; onRename: () => void; onMove: (by: -1 | 1) => void; onRemove: () => void;
};

/** One footer column: its title, whether it shows, and its links. The genres column fills itself from the games. */
export function FooterColumnCard({ column, name, footer, linkName, isFirst, isLast, onChange, onRename, onMove, onRemove }: Props) {
  const c = useSiteCopy().menus;
  const [editing, setEditing] = useState<{ link: NavLink; isNew?: boolean } | null>(null);
  const required = columnRequired(column);
  const setLinks = (links: NavLink[]) => onChange({ ...column, links });
  const add = [
    { label: c.ownLink, onClick: () => setEditing({ isNew: true, link: { id: crypto.randomUUID(), key: null, url: '', enabled: true, labels: { vi: '', en: '' } } }) },
    ...unusedPages(footer).map((key) => ({ label: c.kind[key], onClick: () => setLinks([...column.links, pageLink(key)]) })),
  ];
  return (
    <Card padding={3}>
      <VStack gap={3} hAlign="stretch">
        <HStack gap={1} vAlign="center">
          <StackItem size="fill" className="min-w-0"><Text weight="semibold" maxLines={1}>{name}</Text></StackItem>
          <Switch label={c.show(name)} isLabelHidden size="sm" value={column.enabled} isDisabled={required && column.enabled} onChange={(enabled) => onChange({ ...column, enabled })} />
          <Button label={c.before(name)} isIconOnly size="sm" variant="ghost" icon={<ChevronDown className="rotate-180" />} isDisabled={isFirst} onClick={() => onMove(-1)} />
          <Button label={c.after(name)} isIconOnly size="sm" variant="ghost" icon={<ChevronDown />} isDisabled={isLast} onClick={() => onMove(1)} />
          <Button label={c.edit(name)} isIconOnly size="sm" variant="ghost" icon={<PencilLine />} onClick={onRename} />
          <Button label={c.remove(name)} isIconOnly size="sm" variant="ghost" icon={<Trash2 />} isDisabled={required} onClick={onRemove} />
        </HStack>
        {column.key === 'genres' ? <Text type="supporting" color="secondary">{c.genresText}</Text> : (
          <>
            <LinkList label={name} links={column.links} nameOf={linkName} isRequired={footerRequired} canRemove={(l) => !footerRequired(l)} onChange={setLinks} onEdit={(link) => setEditing({ link })} />
            <HStack><DropdownMenu button={{ label: c.addLink, size: 'sm', variant: 'ghost', icon: <Plus />, isDisabled: column.links.length >= MAX_LINKS }} items={add} /></HStack>
          </>
        )}
      </VStack>
      {editing && (
        <NameDialog title={editing.isNew ? c.addLink : c.editLink} names={editing.link.labels} {...(editing.link.key ? { builtIn: c.kind[editing.link.key] } : { url: editing.link.url })} onClose={() => setEditing(null)}
          onDone={(labels, url) => {
            const next = { ...editing.link, labels, url };
            setLinks(editing.isNew ? [...column.links, next] : column.links.map((x) => (x.id === next.id ? next : x)));
            setEditing(null);
          }} />
      )}
    </Card>
  );
}
