'use client';

import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { DateInput } from '@astryxdesign/core/DateInput';
import { Selector } from '@astryxdesign/core/Selector';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import type { ISODateString } from '@astryxdesign/core/utils';
import { useState } from 'react';

/**
 * Astryx controls for forms that are read with FormData on submit (the game form): each keeps its
 * own value and submits it under `name`, so the form body builder (and its tests) stay unchanged.
 */
type Base = { label: string; name: string; description?: string; placeholder?: string };

export function FText({ defaultValue = '', type, onValue, ...p }: Base & { defaultValue?: string; type?: 'text' | 'url'; onValue?: (v: string) => void }) {
  const [v, setV] = useState(defaultValue);
  return <TextInput label={p.label} description={p.description} placeholder={p.placeholder} htmlName={p.name} type={type} value={v} onChange={(x) => { setV(x); onValue?.(x); }} hasSpellCheck={false} />;
}

export function FArea({ defaultValue = '', rows = 3, maxLength, ...p }: Base & { defaultValue?: string; rows?: number; maxLength?: number }) {
  const [v, setV] = useState(defaultValue);
  return <TextArea label={p.label} description={p.description} placeholder={p.placeholder} htmlName={p.name} value={v} onChange={setV} rows={rows} maxLength={maxLength} />;
}

export function FSelect({ defaultValue, options, ...p }: Base & { defaultValue: string; options: { value: string; label: string }[] }) {
  const [v, setV] = useState(defaultValue);
  return <><Selector label={p.label} description={p.description} options={options} value={v} onChange={setV} /><input type="hidden" name={p.name} value={v} /></>;
}

export function FDate({ defaultValue = '', ...p }: Base & { defaultValue?: string }) {
  const [v, setV] = useState(defaultValue);
  return <><DateInput label={p.label} description={p.description} value={(v || undefined) as ISODateString | undefined} onChange={(d) => setV(d ?? '')} /><input type="hidden" name={p.name} value={v} /></>;
}

/** A checkbox that submits `value` ("on" by default) under `name` when ticked, like a native one. */
export function FCheck({ defaultChecked = false, value = 'on', ...p }: Omit<Base, 'placeholder'> & { defaultChecked?: boolean; value?: string }) {
  const [v, setV] = useState(defaultChecked);
  return <><CheckboxInput label={p.label} description={p.description} value={v} onChange={setV} />{v && <input type="hidden" name={p.name} value={value} />}</>;
}
