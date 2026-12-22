import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import type { ReactNode } from 'react';

export type StatTone = 'accent' | 'success' | 'warning' | 'error' | 'neutral';

/** Values drawn as a small line; the last point is the newest. */
function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const max = Math.max(1, ...values);
  const step = 100 / (values.length - 1);
  const points = values.map((v, i) => `${(i * step).toFixed(2)},${(30 - (v / max) * 26).toFixed(2)}`).join(' ');
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-8 w-24 shrink-0 overflow-visible" aria-hidden>
      <polyline points={points} fill="none" stroke="var(--chart-1)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * A KPI tile, as KpiTile in the Astryx monitoring template: a status dot and label, the figure, one
 * supporting line and an optional sparkline. The whole tile opens the list behind the figure.
 * Figures are numbers; words go in the label or the supporting line.
 */
export function StatTile({ label, value, hint, href, tone = 'neutral', toneLabel, spark }: { label: string; value: string; hint?: ReactNode; href: string; tone?: StatTone; toneLabel?: string; spark?: number[] }) {
  return (
    <ClickableCard href={href} label={`${label}: ${value}`} padding={4} height="100%">
      <VStack gap={2}>
        <HStack gap={2} vAlign="center">
          <StatusDot variant={tone} label={toneLabel ?? label} tooltip={toneLabel} isPulsing={tone === 'error'} />
          <Text type="label" color="secondary" maxLines={1}>{label}</Text>
        </HStack>
        <HStack gap={3} vAlign="end" hAlign="between">
          <Heading level={2} accessibilityLevel={3}>{value}</Heading>
          {spark && <Sparkline values={spark} />}
        </HStack>
        {hint && <Text type="supporting" color="secondary" maxLines={2}>{hint}</Text>}
      </VStack>
    </ClickableCard>
  );
}
