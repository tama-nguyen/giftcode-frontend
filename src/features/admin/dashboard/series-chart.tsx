'use client';

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts';
import type { SeriesDay } from '@/shared/api/contracts/admin';
import { num } from '../labels';
import type { SeriesLine } from './codes-chart';

const short = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
const tick = { fill: 'var(--fg-subtle)', fontSize: 12 };

/** Area chart drawn with tokens only; a visually hidden table carries the same numbers for screen readers. */
export function SeriesChart({ rows, lines, title, dateLabel }: { rows: SeriesDay[]; lines: SeriesLine[]; title: string; dateLabel: string }) {
  const [main, ...rest] = lines;
  const tip = ({ active, payload, label }: Pick<TooltipContentProps, 'active' | 'payload' | 'label'>) => (active && payload?.length ? (
    <div className="rounded-control border border-border bg-surface px-3 py-2 text-small shadow-float">
      <p className="mb-1 font-semibold text-fg">{short(String(label))}</p>
      {lines.map((l) => <p key={l.key} className="flex items-center gap-2 text-fg-muted"><span className="size-2 rounded-full" style={{ background: l.color }} />{l.name}<strong className="ml-auto pl-4 font-semibold text-fg tabular-nums">{num(Number(payload.find((p) => p.dataKey === l.key)?.value ?? 0))}</strong></p>)}
    </div>
  ) : null);
  return (
    <>
      <div aria-hidden className="h-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -16 }} accessibilityLayer={false}>
            <defs><linearGradient id="fill-main" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.22} /><stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="date" tickFormatter={short} tick={tick} tickLine={false} axisLine={{ stroke: 'var(--border)' }} minTickGap={28} dy={6} />
            <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
            <Tooltip content={tip} cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1 }} />
            {rest.map((l) => <Area key={l.key} type="monotone" dataKey={l.key} stroke={l.color} strokeWidth={1.75} strokeDasharray={l.key === 'copies' ? '3 4' : undefined} fill="none" dot={false} activeDot={{ r: 3.5, stroke: 'var(--surface)', strokeWidth: 2, fill: l.color }} isAnimationActive={false} />)}
            {main && <Area type="monotone" dataKey={main.key} stroke={main.color} strokeWidth={2.5} fill="url(#fill-main)" dot={false} activeDot={{ r: 4.5, stroke: 'var(--surface)', strokeWidth: 2, fill: main.color }} isAnimationActive={false} />}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead><tr><th scope="col">{dateLabel}</th>{lines.map((l) => <th key={l.key} scope="col">{l.name}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.date}><th scope="row">{r.date}</th>{lines.map((l) => <td key={l.key}>{r[l.key]}</td>)}</tr>)}</tbody>
      </table>
    </>
  );
}
