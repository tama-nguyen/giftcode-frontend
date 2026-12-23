'use client';

import { Button } from '@astryxdesign/core/Button';
import { Selector } from '@astryxdesign/core/Selector';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { SOCIAL_KINDS, type SocialKind, type SocialLink } from '@/shared/api/admin/site';
import { Plus, Trash2 } from '@/ui/icons/lucide';
import { useSiteCopy } from './copy';
import { validHttpsUrl } from './rules';

export function SocialsField({ links, onChange }: { links: SocialLink[]; onChange: (links: SocialLink[]) => void }) {
  const c = useSiteCopy();
  const change = (index: number, part: Partial<SocialLink>) => onChange(links.map((s, i) => (i === index ? { ...s, ...part } : s)));
  return (
    <VStack gap={3} hAlign="stretch">
      {links.length === 0 && <Text type="supporting" color="secondary">{c.brand.noSocials}</Text>}
      {links.map((link, i) => (
        // rows have no id of their own; every field is controlled, so the index is a safe key
        <HStack key={i} gap={2} vAlign="start">
          <Selector label={c.brand.kind} isLabelHidden width={160} options={SOCIAL_KINDS.map((k) => ({ value: k, label: c.brand.social[k] }))} value={link.kind} onChange={(kind) => change(i, { kind: kind as SocialKind })} />
          <StackItem size="fill">
            <TextInput label={c.brand.url} isLabelHidden type="url" placeholder="https://" value={link.url} onChange={(url) => change(i, { url })} width="100%" hasSpellCheck={false}
              status={link.url && !validHttpsUrl(link.url) ? { type: 'error', message: c.brand.urlError } : undefined} />
          </StackItem>
          <Button label={`${c.brand.removeSocial} ${i + 1}`} isIconOnly icon={<Trash2 />} variant="ghost" tooltip={c.brand.removeSocial} onClick={() => onChange(links.filter((_, j) => j !== i))} />
        </HStack>
      ))}
      <HStack><Button label={c.brand.addSocial} icon={<Plus />} isDisabled={links.length >= 10} onClick={() => onChange([...links, { kind: 'facebook', url: '' }])} /></HStack>
    </VStack>
  );
}
