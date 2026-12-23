import { Card } from '@astryxdesign/core/Card';
import { Collapsible } from '@astryxdesign/core/Collapsible';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { CodeRows, rowFromPublic, rowLabels } from '@/features/site/code-row';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import type { PublicCode } from '@/shared/api/contracts/public';

export const EXPIRED_SHOWN = 20;

/**
 * Expired codes on the plain game page, closed by default but present in the HTML, so a search for an old
 * code still finds the page (the expired tab is noindex). No ad goes in here.
 */
export function ExpiredCodes({ codes, total, gameSlug, allHref, locale, m, now }: { codes: PublicCode[]; total: number; gameSlug: string; allHref: string; locale: Locale; m: Messages; now: number }) {
  if (codes.length === 0) return null;
  const rows = codes.slice(0, EXPIRED_SHOWN).map((c) => rowFromPublic(c, gameSlug, locale, m, now));
  return (
    <Card padding={4}>
      <section id="expired" className="scroll-mt-20">
        <Collapsible defaultIsOpen={false} trigger={<Text as="h2" size="lg" weight="bold">{fill(m.expiredBlock, { n: total })}</Text>}>
          <VStack gap={3} className="pt-3">
            <CodeRows rows={rows} labels={rowLabels(m)} locale={locale} />
            <Link href={allHref}>{m.viewAll}</Link>
          </VStack>
        </Collapsible>
      </section>
    </Card>
  );
}
