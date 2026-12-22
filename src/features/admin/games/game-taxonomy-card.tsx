import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/Stack';
import type { GameDetail, Taxonomy, TaxonomyKind } from '@/shared/api/contracts/admin';
import { Panel } from '@/ui/panel';
import { FCheck } from '../shared/fields';
import { SettingsSection } from '../shared/page-section';

const GROUPS: { kind: TaxonomyKind; name: string; title: string }[] = [{ kind: 'platforms', name: 'platform', title: 'Nền tảng' }, { kind: 'categories', name: 'category', title: 'Thể loại' }];

export function GameTaxonomyCard({ game, taxonomy }: { game?: GameDetail; taxonomy: Taxonomy | null }) {
  return (
    <SettingsSection id="game-taxonomy" title="Nền tảng và thể loại" description="Dùng cho bộ lọc ở trang danh sách game. Tối đa 10 mỗi nhóm.">
      <Panel>
        {!taxonomy && <Text color="secondary">Đang tải danh sách…</Text>}
        {taxonomy && GROUPS.map((g) => (
          <VStack as="fieldset" key={g.kind} gap={2}>
            <legend><Text type="label" weight="semibold">{g.title}</Text></legend>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 2xl:grid-cols-4">
              {taxonomy[g.kind].map((t) => <FCheck key={t.slug} name={g.name} value={t.slug} label={t.names.vi ?? t.names.en ?? t.slug} defaultChecked={(game?.[g.kind] ?? []).includes(t.slug)} />)}
            </div>
          </VStack>
        ))}
      </Panel>
    </SettingsSection>
  );
}
