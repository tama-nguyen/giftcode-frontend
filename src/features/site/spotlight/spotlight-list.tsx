import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Card } from '@astryxdesign/core/Card';
import { List, ListItem } from '@astryxdesign/core/List';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Text } from '@astryxdesign/core/Text';
import Image from 'next/image';
import type { SlideView } from './types';

/** The desktop column beside the banner: every slide, the shown one highlighted with the time left on it. */
export function SpotlightList({ slides, active, progress, onSelect }: { slides: SlideView[]; active: number; progress: number | null; onSelect: (i: number) => void }) {
  return (
    <List density="compact">
      {slides.map((s, i) => (
        <ListItem
          key={s.id}
          isSelected={i === active}
          onClick={() => onSelect(i)}
          startContent={(
            <span className="block w-16 shrink-0">
              <Card padding={0} variant="muted">
                <AspectRatio ratio={16 / 9} fit="cover">
                  <Image unoptimized src={s.imageUrl} alt="" fill sizes="64px" referrerPolicy="no-referrer" className="object-cover" />
                </AspectRatio>
              </Card>
            </span>
          )}
          label={<Text weight={i === active ? 'semibold' : 'normal'} maxLines={2}>{s.name}</Text>}
          description={i === active && progress !== null ? <span aria-hidden className="block pt-1"><ProgressBar label={s.name} isLabelHidden value={progress} max={100} /></span> : undefined}
        />
      ))}
    </List>
  );
}
