'use client';

import { Badge, type BadgeVariant } from '@astryxdesign/core/Badge';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import type { ImportResult } from '@/shared/api/contracts/admin';
import { num } from '../labels';

const STATE: Record<ImportResult['state'], { text: string; tone: BadgeVariant }> = {
  new: { text: 'Mới', tone: 'success' }, created: { text: 'Đã thêm', tone: 'purple' }, duplicate: { text: 'Đã có', tone: 'neutral' }, invalid: { text: 'Lỗi', tone: 'error' },
};

/** The API explains a bad line in English; the two messages it can send are said in Vietnamese here. */
export function lineError(e?: string): string | undefined {
  if (!e) return undefined;
  if (e.startsWith('invalid code')) return 'Code không hợp lệ: không có dấu cách, dùng | để tách code, phần thưởng và hạn.';
  if (e.startsWith('invalid expiry')) return 'Ngày hết hạn sai, dùng dạng 2027-01-31.';
  return e;
}

type Row = ImportResult & Record<string, unknown>;

export function ImportResults({ results, committed }: { results: ImportResult[]; committed: boolean }) {
  const count = (s: ImportResult['state']) => results.filter((r) => r.state === s).length;
  const summary = committed
    ? `Đã thêm ${num(count('created'))} code. ${num(count('duplicate'))} đã có, ${num(count('invalid'))} dòng lỗi.`
    : `${num(count('new'))} code mới sẽ được thêm. ${num(count('duplicate'))} đã có, ${num(count('invalid'))} dòng lỗi.`;
  return (
    <>
      <p role="status" className="border-b border-border px-5 py-3 text-body font-semibold">{summary}</p>
      <div className="sticky-table">
        <Table
          data={results as Row[]}
          idKey={(r) => String(r.line)}
          density="compact"
          dividers="rows"
          hasHover
          columns={[
            { key: 'line', header: 'Dòng', width: pixel(72), align: 'end', renderCell: (r) => <span className="tabular-nums text-fg-muted">{r.line}</span> },
            { key: 'code', header: 'Code', width: proportional(1, { minWidth: 160 }), renderCell: (r) => r.code ? <span className="font-mono font-bold">{r.code}</span> : <span className="text-fg-subtle">(trống)</span> },
            { key: 'state', header: 'Kết quả', width: proportional(2, { minWidth: 220 }), renderCell: (r) => <div className="flex flex-wrap items-center gap-2" data-line={r.line}><Badge variant={STATE[r.state].tone} label={STATE[r.state].text} />{r.error && <span className="text-small text-danger">{lineError(r.error)}</span>}</div> },
          ]}
        />
      </div>
    </>
  );
}
