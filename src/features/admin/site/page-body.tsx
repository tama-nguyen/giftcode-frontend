'use client';

import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { TextArea } from '@astryxdesign/core/TextArea';
import { useState } from 'react';
import type { SiteLocale } from '@/shared/api/admin/site';
import { RichText } from '@/ui/rich-text';
import { useSiteCopy } from './copy';

type Props = { label: string; description: string; locale: SiteLocale; value: string; builtIn: string; onChange: (body: string) => void };

/** The body of an information page: start from the built-in text, see it as readers will, or go back to the built-in text. */
export function PageBody({ label, description, locale, value, builtIn, onChange }: Props) {
  const c = useSiteCopy().pages;
  const [preview, setPreview] = useState(false);
  const empty = !value.trim();
  return (
    <VStack gap={2} hAlign="stretch">
      <TextArea label={label} description={description} rows={14} value={value} onChange={onChange} htmlMaxLength={20000} />
      <HStack gap={2} wrap="wrap">
        {empty ? <Button label={c.copyDefault} size="sm" onClick={() => onChange(builtIn)} /> : <Button label={c.clearBody} size="sm" variant="ghost" onClick={() => onChange('')} />}
        <Button label={preview ? c.hidePreview : c.preview} size="sm" variant="ghost" aria-expanded={preview} onClick={() => setPreview(!preview)} />
      </HStack>
      {preview && <Card variant="muted" padding={4}><RichText text={empty ? builtIn : value} locale={locale} /></Card>}
    </VStack>
  );
}
