'use client';

import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { FileInput } from '@astryxdesign/core/FileInput';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import { uploadMedia } from '@/shared/api/admin/media';
import { Trash2 } from '@/ui/icons/lucide';
import { useAction } from '../hooks';
import { useSiteCopy } from './copy';
import { validImageUrl } from './rules';

type Props = { label: string; description?: string; value: string; onChange: (url: string) => void; alt: string; ratio?: number; isRequired?: boolean };

/** One image of the site: preview, upload, address and remove. An upload replaces the address at once. */
export function ImageField({ label, description, value, onChange, alt, ratio = 16 / 9, isRequired }: Props) {
  const c = useSiteCopy();
  const { run, busy } = useAction();
  const [broken, setBroken] = useState('');
  const url = value.trim();
  const valid = validImageUrl(value);
  async function upload(file: File | File[] | null) {
    if (!(file instanceof File)) return;
    await run(async () => {
      const { url } = await uploadMedia(file, alt, alt);
      if (!url) throw new Error('upload returned no address');
      onChange(url);
    });
  }
  return (
    <VStack gap={2}>
      <Text weight="medium">{label}</Text>
      {description && <Text type="supporting" color="secondary">{description}</Text>}
      <Card padding={0} variant="muted" maxWidth={ratio > 1 ? 360 : 160}>
        <AspectRatio ratio={ratio} fit={url && valid && broken !== url ? 'contain' : 'center'}>
          {url && valid && broken !== url ? (
            // eslint-disable-next-line @next/next/no-img-element -- an uploaded or external image, shown as it is
            <img src={url} alt={c.image.preview(label)} onError={() => setBroken(url)} referrerPolicy="no-referrer" className="size-full object-contain" />
          ) : (
            <Text type="supporting" color="secondary">{c.image.none}</Text>
          )}
        </AspectRatio>
      </Card>
      <FileInput label={`${c.image.upload}: ${label}`} isLabelHidden placeholder={c.image.upload} description={c.image.uploadHint} accept="image/png,image/jpeg,image/webp,image/gif" maxSize={5 * 1024 * 1024} value={null} onChange={(f) => void upload(f)} isLoading={busy} />
      <HStack gap={2} vAlign="end">
        <TextInput label={`${c.image.url}: ${label}`} isLabelHidden placeholder={c.image.url} value={value} onChange={onChange} width="100%" hasSpellCheck={false} isRequired={isRequired} status={valid ? undefined : { type: 'error', message: c.image.invalid }} />
        {url && <Button label={`${c.image.remove}: ${label}`} isIconOnly icon={<Trash2 />} variant="ghost" tooltip={c.image.remove} onClick={() => onChange('')} />}
      </HStack>
    </VStack>
  );
}
