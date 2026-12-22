'use client';

import { NumberInput } from '@astryxdesign/core/NumberInput';
import { useState } from 'react';
import { accentFor } from '@/lib/accent';
import type { GameDetail } from '@/shared/api/contracts/admin';
import { Panel } from '@/ui/panel';
import { FCheck, FText } from '../shared/fields';

/** Switches that change how the public page behaves, plus code matching rules. */
export function GameSettingsCard({ game }: { game?: GameDetail }) {
  const [days, setDays] = useState<number | null>(game?.unknown_after_days ?? 30);
  return (
    <Panel id="game-settings" title="Hiển thị và code">
      <div className="flex flex-col gap-4 px-5 pb-5">
        <div className="flex flex-col gap-2.5">
          <FCheck name="trending" label="Đang hot (hiện ở trang chủ)" defaultChecked={game?.is_trending ?? false} />
          <FCheck name="ads" label="Cho phép quảng cáo trên trang game" defaultChecked={game?.ads_enabled ?? true} />
          <FCheck name="autoPublish" label="Tự đăng code từ nguồn tin cậy" defaultChecked={game?.auto_publish_official ?? false} />
          <FCheck name="caseSensitive" label="Code phân biệt chữ hoa, chữ thường" defaultChecked={game?.codes_case_sensitive ?? false} />
        </div>
        <div className="flex items-center gap-3 rounded-control border border-border p-3">
          {/* Astryx has no colour picker: the native one, labelled and sized like a control. */}
          <label className="flex items-center gap-2 text-body font-medium text-fg">
            <input name="accent" type="color" defaultValue={game?.accent_color ?? toHex(accentFor(game?.slug ?? 'game'))} className="h-9 w-12 cursor-pointer rounded-control border border-border bg-surface" />
            Màu nhấn
          </label>
          <FCheck name="useAccent" label="Dùng màu này" description="Không chọn thì màu được tạo từ slug." defaultChecked={!!game?.accent_color} />
        </div>
        <FText label="Mẫu code (regex)" name="codePattern" description="Để trống nếu không chắc. Ví dụ: [A-Z0-9]{8,20}" defaultValue={game?.code_pattern ?? ''} />
        <NumberInput label="Chuyển sang 'Chưa xác minh' sau (ngày)" description="Code không được xác nhận lại sau số ngày này." value={days ?? undefined} onChange={(v) => setDays(v ?? null)} min={1} max={365} isIntegerOnly />
        <input type="hidden" name="unknownAfterDays" value={days ?? ''} />
      </div>
    </Panel>
  );
}

/** <input type=color> only takes #rrggbb, and the accent derived from the slug is `hsl(h s% l%)`: convert it. */
function toHex(c: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(c)) return c;
  const [h = 0, s = 70, l = 45] = (c.match(/[\d.]+/g) ?? []).map(Number);
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
}
