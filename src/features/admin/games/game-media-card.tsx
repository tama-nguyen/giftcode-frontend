'use client';

import { useState } from 'react';
import type { GameDetail } from '@/shared/api/contracts/admin';
import { Panel } from '@/ui/panel';
import { FText } from '../shared/fields';
import { STORE_FIELDS } from './game-options';

/** Icon link, cover upload and store ids. The cover is uploaded first, then its id is saved with the game. */
export function GameMediaCard({ game }: { game?: GameDetail }) {
  const [icon, setIcon] = useState(game?.icon_url ?? '');
  const store = game?.store ?? {};
  const validIcon = /^https:\/\/\S+$/.test(icon.trim());
  return (
    <Panel id="game-media" title="Ảnh và cửa hàng">
      <div className="flex flex-col gap-4 px-5 pb-5">
        <div className="flex items-end gap-3">
          <div className="min-w-0 flex-1"><FText label="Link icon" name="iconUrl" type="url" description="Ảnh vuông, https." placeholder="https://" defaultValue={game?.icon_url ?? ''} onValue={setIcon} /></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {validIcon ? <img src={icon.trim()} alt="Xem trước icon" width={56} height={56} referrerPolicy="no-referrer" className="mb-6 size-14 rounded-control border border-border object-cover" /> : <span className="mb-6 size-14 shrink-0 rounded-control border border-dashed border-border-strong" aria-hidden />}
        </div>
        <fieldset className="flex flex-col gap-3 rounded-control border border-border p-4">
          <legend className="px-1 text-small font-semibold">Ảnh bìa</legend>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {game?.cover?.url && <img src={game.cover.url} alt={game.cover.altVi} className="aspect-video w-full rounded-control border border-border object-cover" />}
          {/* Native file input: it has to be part of the FormData the form uploads. */}
          <label className="flex flex-col gap-1.5 text-body font-medium text-fg">
            Chọn ảnh bìa
            <input name="cover" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="rounded-control border border-border bg-surface p-2 text-body text-fg-muted file:mr-3 file:rounded-control file:border-0 file:bg-brand-subtle file:px-3 file:py-1.5 file:font-medium file:text-fg-brand" />
            <span className="text-small font-normal text-fg-muted">PNG, JPEG, WebP hoặc GIF, tối đa 5 MB. Ảnh ngang 16:9 đẹp nhất.</span>
          </label>
          <FText label="Mô tả ảnh (Tiếng Việt)" name="altVi" defaultValue={game?.cover?.altVi ?? ''} />
          <FText label="Mô tả ảnh (English)" name="altEn" defaultValue={game?.cover?.altEn ?? ''} />
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {STORE_FIELDS.map((s) => <FText key={s.key} label={s.label} name={`store_${s.key}`} placeholder={s.placeholder} defaultValue={store[s.key] ?? ''} />)}
        </div>
      </div>
    </Panel>
  );
}
