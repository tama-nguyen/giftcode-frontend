'use client';

import { Button } from '@astryxdesign/core/Button';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { useState } from 'react';
import { saveNavigation, type NavColumn, type NavLink, type Navigation } from '@/shared/api/admin/navigation';
import { Plus } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdminI18n } from '../i18n';
import { useSiteCopy } from './copy';
import { FooterColumnCard } from './footer-column-card';
import { LinkList } from './link-list';
import { NameDialog } from './name-dialog';
import { MAX_COLUMNS, MAX_SIDEBAR, sidebarRequired, unusedColumns, validNavigation } from './navigation-rules';
import { moved } from './rules';
import { SaveBar } from './save-bar';
import { useDraft } from './use-draft';
import { useStaleSave } from './use-stale-save';

/** What the open dialog edits: a side menu link, or the title of a footer column. `isNew` adds it when done. */
type Editing = { kind: 'link'; link: NavLink; isNew?: boolean } | { kind: 'column'; column: NavColumn; isNew?: boolean };
const NO_NAMES = { vi: '', en: '' };

/** The side menu (the phone menu follows it) and the footer columns, saved together. */
export function NavigationTab({ navigation, defaults, onSaved, onStale }: { navigation: Navigation; defaults: Navigation; onSaved: () => Promise<void>; onStale: () => void }) {
  const copy = useSiteCopy();
  const c = copy.menus;
  const { locale } = useAdminI18n();
  // the version is left out: saving the brand moves it on, and must not throw away what was typed here
  const draft = useDraft({ sidebar: navigation.sidebar, footer: navigation.footer });
  const edited: Navigation = { ...draft.value, updatedAt: navigation.updatedAt };
  const { save, busy } = useStaleSave(saveNavigation, onSaved, onStale);
  const [editing, setEditing] = useState<Editing | null>(null);
  const { sidebar, footer } = draft.value;
  const linkName = (l: NavLink) => l.labels[locale] || (l.key ? c.kind[l.key] : l.labels.vi || c.newLink);
  const columnName = (x: NavColumn) => x.titles[locale] || (x.key ? c.column[x.key] : x.titles.vi || c.newColumn);
  const setColumn = (next: NavColumn) => draft.patch({ footer: footer.map((x) => (x.id === next.id ? next : x)) });
  const put = <T extends { id: string }>(list: T[], item: T, isNew?: boolean) => (isNew ? [...list, item] : list.map((x) => (x.id === item.id ? item : x)));
  const builtInColumns = unusedColumns(footer);
  const addColumn = [
    { label: c.ownColumn, onClick: () => setEditing({ kind: 'column', isNew: true, column: { id: crypto.randomUUID(), key: null, enabled: true, titles: NO_NAMES, links: [] } }) },
    ...builtInColumns.map((key) => ({ label: c.column[key], onClick: () => draft.patch({ footer: [...footer, { id: key, key, enabled: true, titles: NO_NAMES, links: [] }] }) })),
  ];
  return (
    <VStack gap={6} hAlign="stretch">
      <Panel title={c.sidebar} subtitle={c.sidebarText}
        actions={<Button label={c.addLink} icon={<Plus />} size="sm" isDisabled={sidebar.length >= MAX_SIDEBAR} onClick={() => setEditing({ kind: 'link', isNew: true, link: { id: crypto.randomUUID(), key: null, url: '', enabled: true, labels: NO_NAMES } })} />}>
        <LinkList label={c.sidebar} links={sidebar} nameOf={linkName} isRequired={sidebarRequired} canRemove={(l) => l.key === null} onChange={(next) => draft.patch({ sidebar: next })} onEdit={(link) => setEditing({ kind: 'link', link })} />
      </Panel>
      <Panel title={c.footer} subtitle={c.footerText}
        actions={<DropdownMenu alignment="end" button={{ label: c.addColumn, size: 'sm', icon: <Plus />, isDisabled: footer.length >= MAX_COLUMNS }} items={addColumn} />}>
        <div className="grid items-start gap-4 xl:grid-cols-2">
          {footer.map((column, i) => (
            <FooterColumnCard key={column.id} column={column} name={columnName(column)} footer={footer} linkName={linkName} isFirst={i === 0} isLast={i === footer.length - 1}
              onChange={setColumn} onRename={() => setEditing({ kind: 'column', column })} onMove={(by) => draft.patch({ footer: moved(footer, i, by) })} onRemove={() => draft.patch({ footer: footer.filter((x) => x.id !== column.id) })} />
          ))}
        </div>
      </Panel>
      <HStack gap={3} hAlign="end" wrap="wrap">
        <Button label={c.reset} variant="ghost" isDisabled={busy} onClick={() => draft.patch({ sidebar: defaults.sidebar, footer: defaults.footer })} />
        <SaveBar dirty={draft.dirty} busy={busy} canSave={validNavigation(edited)} onSave={() => void save(edited)} onReset={draft.reset} />
      </HStack>
      {editing?.kind === 'link' && (
        <NameDialog title={editing.isNew ? c.addLink : c.editLink} names={editing.link.labels} {...(editing.link.key ? { builtIn: c.kind[editing.link.key] } : { url: editing.link.url })} onClose={() => setEditing(null)}
          onDone={(labels, url) => { draft.patch({ sidebar: put(sidebar, { ...editing.link, labels, url }, editing.isNew) }); setEditing(null); }} />
      )}
      {editing?.kind === 'column' && (
        <NameDialog title={editing.isNew ? c.addColumn : c.editColumn} names={editing.column.titles} {...(editing.column.key && { builtIn: c.column[editing.column.key] })} onClose={() => setEditing(null)}
          onDone={(titles) => { draft.patch({ footer: put(footer, { ...editing.column, titles }, editing.isNew) }); setEditing(null); }} />
      )}
    </VStack>
  );
}
