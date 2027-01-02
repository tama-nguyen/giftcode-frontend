import { HStack } from '@astryxdesign/core/HStack';
import { Token } from '@astryxdesign/core/Token';
import type { Hub } from '@/lib/hubs';
import { fill, type Locale, type Messages } from '@/lib/i18n';

/** Small links to landing pages (/games/{hub}), in the server HTML so a crawler follows them. `counts` adds each one's game count. */
export function HubLinks({ hubs, locale, m, counts = false }: { hubs: Hub[]; locale: Locale; m: Pick<Messages, 'hubCount'>; counts?: boolean }) {
  return (
    <HStack gap={2} wrap="wrap">
      {hubs.map((h) => <Token key={h.slug} label={counts ? fill(m.hubCount, { name: h.name, n: h.count }) : h.name} href={`/${locale}/games/${h.slug}`} />)}
    </HStack>
  );
}
