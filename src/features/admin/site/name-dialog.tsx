'use client';

import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import { FormDialog, Wide } from '../shared/form-dialog';
import { useSiteCopy } from './copy';
import { LimitedInput } from './limited-input';
import { NAME_LIMIT, validLinkUrl } from './navigation-rules';

type Names = { vi: string; en: string };
type Props = { title: string; names: Names; /** The built-in name an empty field shows; without it both names are needed. */ builtIn?: string; /** The address of the owner's own link. */ url?: string; onClose: () => void; onDone: (names: Names, url: string) => void };

/** The name of a menu link or a footer column in both languages, and the address of an own link. */
export function NameDialog({ title, names, builtIn, url: savedUrl, onClose, onDone }: Props) {
  const c = useSiteCopy();
  const [vi, setVi] = useState(names.vi);
  const [en, setEn] = useState(names.en);
  const [url, setUrl] = useState(savedUrl ?? '');
  const badUrl = savedUrl !== undefined && !validLinkUrl(url);
  const canSubmit = !badUrl && (builtIn !== undefined || (!!vi.trim() && !!en.trim()));
  return (
    <FormDialog title={title} subtitle={builtIn === undefined ? undefined : c.menus.emptyName(builtIn)} width={520} submitLabel={c.menus.apply} canSubmit={canSubmit} onClose={onClose} onSubmit={() => onDone({ vi: vi.trim(), en: en.trim() }, url.trim())}>
      <LimitedInput limit={NAME_LIMIT} label={`${c.menus.name} (${c.langs.vi})`} value={vi} onChange={setVi} isRequired={builtIn === undefined} />
      <LimitedInput limit={NAME_LIMIT} label={`${c.menus.name} (${c.langs.en})`} value={en} onChange={setEn} isRequired={builtIn === undefined} />
      {savedUrl !== undefined && <Wide><TextInput label={c.menus.url} description={c.menus.urlHint} value={url} onChange={setUrl} isRequired status={url && badUrl ? { type: 'error', message: c.menus.urlError } : undefined} /></Wide>}
    </FormDialog>
  );
}
