'use client';

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts';
import { Card } from '@astryxdesign/core/Card';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { num } from '../labels';

const short = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
const tick = { fill: 'var(--fg-subtle)', fontSize: 12 };

/** Area chart drawn with tokens only; a visually hidden table carries the same numbers for screen readers. */
/** One line of a daily series: which number of the row it draws. */
export type SeriesLineOf<R> = { key: Exclude<keyof R, 'date'> & string; name: string; color: string };

/** Any daily series: rows carry their UTC day (YYYY-MM-DD) and one number per line. */
export type SeriesChartProps<R> = { rows: R[]; lines: SeriesLineOf<R>[]; title: string; dateLabel: string; kind?: 'area' | 'bar' };

export function SeriesChart<R extends { date: string }>({ rows, lines, title, dateLabel, kind = 'area' }: SeriesChartProps<R>) {
  const [main, ...rest] = lines;
  const tip = ({ active, payload, label }: Pick<TooltipContentProps, 'active' | 'payload' | 'label'>) => (active && payload?.length ? (
    <Card padding={3} elevation="med">
      <VStack gap={1}>
        <Text weight="semibold">{short(String(label))}</Text>
        {lines.map((l) => <HStack key={l.key} gap={2} vAlign="center"><svg width="8" height="8" aria-hidden><circle cx="4" cy="4" r="4" fill={l.color} /></svg><Text type="supporting" color="secondary">{l.name}</Text><Text weight="semibold" hasTabularNumbers>{num(Number(payload.find((p) => p.dataKey === l.key)?.value ?? 0))}</Text></HStack>)}
      </VStack>
    </Card>
  ) : null);
  return (
    <>
      <div aria-hidden className="h-full">
        <ResponsiveContainer width="100%" height="100%">
          {kind === 'bar' ? (
          <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -16 }} accessibilityLayer={false} barCategoryGap="18%">
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="date" tickFormatter={short} tick={tick} tickLine={false} axisLine={{ stroke: 'var(--border)' }} minTickGap={28} dy={6} />
            <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
            <Tooltip content={tip} cursor={{ fill: 'var(--border)', fillOpacity: 0.5 }} />
            {/* stacked: one column a day stays readable over 90 days; the tooltip gives each part */}
            {lines.map((l, i) => <Bar key={l.key} dataKey={l.key} stackId="day" fill={l.color} radius={i === lines.length - 1 ? [3, 3, 0, 0] : 0} maxBarSize={28} isAnimationActive={false} />)}
          </BarChart>
          ) : (
          <AreaChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -16 }} accessibilityLayer={false}>
            <defs><linearGradient id="fill-main" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.22} /><stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="date" tickFormatter={short} tick={tick} tickLine={false} axisLine={{ stroke: 'var(--border)' }} minTickGap={28} dy={6} />
            <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
            <Tooltip content={tip} cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1 }} />
            {rest.map((l) => <Area key={l.key} type="monotone" dataKey={l.key} stroke={l.color} strokeWidth={1.75} fill="none" dot={false} activeDot={{ r: 3.5, stroke: 'var(--surface)', strokeWidth: 2, fill: l.color }} isAnimationActive={false} />)}
            {main && <Area type="monotone" dataKey={main.key} stroke={main.color} strokeWidth={2.5} fill="url(#fill-main)" dot={false} activeDot={{ r: 4.5, stroke: 'var(--surface)', strokeWidth: 2, fill: main.color }} isAnimationActive={false} />}
          </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead><tr><th scope="col">{dateLabel}</th>{lines.map((l) => <th key={l.key} scope="col">{l.name}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.date}><th scope="row">{r.date}</th>{lines.map((l) => <td key={l.key}>{String(r[l.key])}</td>)}</tr>)}</tbody>
      </table>
    </>
  );
}
