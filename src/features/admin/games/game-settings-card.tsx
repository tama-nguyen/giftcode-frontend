'use client';

import { NumberInput } from '@astryxdesign/core/NumberInput';
import { useState } from 'react';
import { accentFor } from '@/lib/accent';
import type { GameDetail } from '@/shared/api/contracts/admin';
import { Card } from '@astryxdesign/core/Card';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { Panel } from '@/ui/panel';
import { SettingsSection } from '../shared/page-section';
import { FCheck, FSelect, FText } from '../shared/fields';
import { VN_LICENSES } from './game-options';

/** Switches that change how the public page behaves, plus code matching rules. */
export function GameSettingsCard({ game }: { game?: GameDetail }) {
  const [days, setDays] = useState<number | null>(game?.unknownAfterDays ?? 30);
  return (
    <SettingsSection id="game-settings" title="Hiển thị và code" description="Cách trang game hiện ra và cách nhận diện code của game này.">
      <Panel>
        <VStack gap={3}>
          <FCheck name="trending" label="Đang hot (hiện ở trang chủ)" defaultChecked={game?.isTrending ?? false} />
          <FCheck name="ads" label="Cho phép quảng cáo trên trang game" defaultChecked={game?.adsEnabled ?? true} />
          <FCheck name="autoPublish" label="Tự đăng code từ nguồn tin cậy" defaultChecked={game?.autoPublishOfficial ?? false} />
          <FCheck name="caseSensitive" label="Code phân biệt chữ hoa, chữ thường" defaultChecked={game?.codesCaseSensitive ?? false} />
        </VStack>
        <Card variant="muted" padding={3}>
          <HStack gap={4} vAlign="center" wrap="wrap">
            {/* Astryx has no colour picker: the native one, labelled. */}
            <HStack as="label" gap={2} vAlign="center">
              <input name="accent" type="color" defaultValue={game?.accentColor ?? toHex(accentFor(game?.slug ?? 'game'))} className="h-9 w-12 cursor-pointer" />
              <Text weight="medium">Màu nhấn</Text>
            </HStack>
            <FCheck name="useAccent" label="Dùng màu này" description="Không chọn thì màu được tạo từ slug." defaultChecked={!!game?.accentColor} />
          </HStack>
        </Card>
        <div className="grid gap-4 sm:grid-cols-2">
        <FText label="Mẫu code (regex)" name="codePattern" description="Để trống nếu không chắc. Ví dụ: [A-Z0-9]{8,20}" defaultValue={game?.codePattern ?? ''} />
        <NumberInput label="Chuyển sang 'Có thể đã hết hạn' sau (ngày)" description="Áp dụng cho code không có hạn dùng và không được xác nhận lại." value={days ?? undefined} onChange={(v) => setDays(v ?? null)} min={1} max={365} isIntegerOnly />
        </div>
        <input type="hidden" name="unknownAfterDays" value={days ?? ''} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FSelect label="Phát hành tại Việt Nam" name="vnLicense" description="Theo giấy phép G1 đã kiểm tra. Chưa ẩn game nào theo mục này." options={VN_LICENSES} defaultValue={game?.vnLicense ?? 'unknown'} />
          <FText label="Số quyết định cấp phép" name="vnLicenseRef" description="Ví dụ: 1731/QĐ-BTTTT" defaultValue={game?.vnLicenseRef ?? ''} />
        </div>
      </Panel>
    </SettingsSection>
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
