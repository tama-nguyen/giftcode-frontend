import type { GameDetail, Taxonomy, TaxonomyKind } from '@/shared/api/contracts/admin';
import { Panel } from '@/ui/panel';
import { FCheck } from '../shared/fields';

const GROUPS: { kind: TaxonomyKind; name: string; title: string }[] = [{ kind: 'platforms', name: 'platform', title: 'Nền tảng' }, { kind: 'categories', name: 'category', title: 'Thể loại' }];

export function GameTaxonomyCard({ game, taxonomy }: { game?: GameDetail; taxonomy: Taxonomy | null }) {
  return (
    <Panel id="game-taxonomy" title="Nền tảng và thể loại" subtitle="Dùng cho bộ lọc ở trang danh sách game. Tối đa 10 mỗi nhóm.">
      <div className="flex flex-col gap-5 px-5 pb-5">
        {!taxonomy && <p className="text-body text-fg-muted">Đang tải danh sách…</p>}
        {taxonomy && GROUPS.map((g) => (
          <fieldset key={g.kind}>
            <legend className="mb-2 text-small font-semibold text-fg">{g.title}</legend>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 2xl:grid-cols-4">
              {taxonomy[g.kind].map((t) => <FCheck key={t.slug} name={g.name} value={t.slug} label={t.names.vi ?? t.names.en ?? t.slug} defaultChecked={(game?.[g.kind] ?? []).includes(t.slug)} />)}
            </div>
          </fieldset>
        ))}
      </div>
    </Panel>
  );
}
