import type { GameDetail } from '@/shared/api/contracts/admin';
import { Panel } from '@/ui/panel';
import { FDate, FSelect, FText } from '../shared/fields';
import { ECOSYSTEMS } from './game-options';

const URL_HINT = 'Bắt đầu bằng https://';

/** Identity of the game: slug, ecosystem, studio, dates and official links. */
export function GameBasicsCard({ game }: { game?: GameDetail }) {
  const eco = game?.ecosystem ?? 'mobile';
  const known = ECOSYSTEMS.some((e) => e.value === eco);
  return (
    <Panel id="game-basics" title="Thông tin chung" subtitle="Slug là đường dẫn của trang game, nên đặt một lần rồi giữ nguyên.">
      <div className="grid gap-4 px-5 pb-5 sm:grid-cols-2 2xl:grid-cols-3">
        <FText label="Slug" name="slug" description="Chữ thường, số và gạch ngang. Ví dụ: genshin-impact" defaultValue={game?.slug} />
        <FSelect label="Hệ sinh thái" name="ecosystem" defaultValue={eco} options={[...(!known ? [{ value: eco, label: eco }] : []), ...ECOSYSTEMS]} />
        <FText label="Nhà phát triển" name="developer" defaultValue={game?.developer ?? ''} />
        <FText label="Nhà phát hành" name="publisher" defaultValue={game?.publisher ?? ''} />
        <FDate label="Ngày ra mắt" name="releaseDate" defaultValue={game?.release_date?.slice(0, 10) ?? ''} />
        <FText label="Trang chính thức" name="officialUrl" type="url" description={URL_HINT} placeholder="https://" defaultValue={game?.official_url ?? ''} />
        <div className="sm:col-span-2"><FText label="Trang nhập code chính thức" name="officialRedeemUrl" type="url" description="Chỉ điền khi game có trang nhập code trên web." placeholder="https://" defaultValue={game?.official_redeem_url ?? ''} /></div>
      </div>
    </Panel>
  );
}
