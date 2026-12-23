'use client';

import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/Stack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { useSiteCopy } from './copy';

/** The end of a form: what is unsaved, discard, and save. */
export function SaveBar({ label, dirty, busy, canSave = true, onSave, onReset }: { label?: string; dirty: boolean; busy: boolean; canSave?: boolean; onSave: () => void; onReset: () => void }) {
  const c = useSiteCopy();
  return (
    <HStack gap={3} vAlign="center" hAlign="end" wrap="wrap">
      {dirty && <HStack gap={2} vAlign="center"><StatusDot variant="warning" label={c.unsaved} /><Text type="supporting" color="secondary" role="status">{c.unsaved}</Text></HStack>}
      {dirty && <Button label={c.undo} variant="ghost" isDisabled={busy} onClick={onReset} />}
      <Button label={label ?? c.save} variant="primary" isLoading={busy} isDisabled={!dirty || !canSave || busy} onClick={onSave} />
    </HStack>
  );
}
