'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import type { Spotlight } from '@/shared/api/admin/site';
import { ChevronDown, PencilLine, Trash2 } from '@/ui/icons/lucide';
import { useSiteCopy } from './copy';
import { slideState } from './rules';

type Props = {
  slide: Spotlight; title: string; game: string; isFirst: boolean; isLast: boolean; busy: boolean;
  onMove: (by: -1 | 1) => void; onToggle: (enabled: boolean) => void; onEdit: () => void; onDelete: () => void;
};

const BADGE = { live: 'success', scheduled: 'info', ended: 'neutral', hidden: 'neutral' } as const;

export function SlideRow({ slide, title, game, isFirst, isLast, busy, onMove, onToggle, onEdit, onDelete }: Props) {
  const c = useSiteCopy();
  const state = slideState(slide);
  return (
    <HStack gap={4} vAlign="center">
      <Card padding={0} width={160} height={90}>
        {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded or external image */}
        <img src={slide.imageUrl} alt={c.slides.thumbnail(title)} referrerPolicy="no-referrer" loading="lazy" className="size-full object-cover" />
      </Card>
      <StackItem size="fill" className="min-w-0">
        <VStack gap={0.5} hAlign="start">
          <Text weight="semibold" maxLines={1}>{title}</Text>
          <Text type="supporting" color="secondary" maxLines={1}>{game}</Text>
          <Badge variant={BADGE[state]} label={c.slides[state]} />
        </VStack>
      </StackItem>
      <HStack gap={1} vAlign="center">
        <Switch label={c.slides.enabled(title)} isLabelHidden value={slide.enabled} isDisabled={busy} onChange={onToggle} />
        <Button label={c.slides.up(title)} isIconOnly size="sm" variant="ghost" icon={<ChevronDown className="rotate-180" />} isDisabled={busy || isFirst} onClick={() => onMove(-1)} />
        <Button label={c.slides.down(title)} isIconOnly size="sm" variant="ghost" icon={<ChevronDown />} isDisabled={busy || isLast} onClick={() => onMove(1)} />
        <Button label={c.slides.edit(title)} isIconOnly size="sm" variant="ghost" icon={<PencilLine />} onClick={onEdit} />
        <Button label={c.slides.remove(title)} isIconOnly size="sm" variant="ghost" icon={<Trash2 />} isDisabled={busy} onClick={onDelete} />
      </HStack>
    </HStack>
  );
}
