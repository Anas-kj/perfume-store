import type { ReactNode } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { money } from '../../lib/format'
import type { MonthlyPoint, StatusSlice, TopPerfume } from '../../types/api'
import { STATUS_COLORS } from '../orders/status'

/** SVG attributes cannot use Tailwind classes, so these repeat the theme's tokens. */
const SERIES = '#A87C2E'
const GRID = '#E8DFD1'
const TICK = { fill: '#6E6458', fontSize: 12 }
const TOOLTIP = {
  contentStyle: { borderRadius: 12, borderColor: GRID, fontSize: 13 },
  labelStyle: { color: '#2A2420', fontWeight: 600 },
  itemStyle: { color: '#2A2420' },
}

const compact = new Intl.NumberFormat('en', { notation: 'compact' })

function NoData({ children }: { children: string }) {
  return <p className="py-14 text-center text-body text-muted">{children}</p>
}

/** The same numbers as text, for screen readers and anyone who wants exact values. */
function ChartData({ columns, rows }: { columns: [string, string]; rows: [string, ReactNode][] }) {
  return (
    <details className="text-[13px] text-muted">
      <summary className="cursor-pointer py-2 font-semibold text-gold-text">View as table</summary>
      <table className="mt-2 w-full text-left">
        <thead>
          <tr>
            <th className="py-1 font-medium">{columns[0]}</th>
            <th className="py-1 text-right font-medium">{columns[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-t border-line text-ink">
              <td className="py-2">{label}</td>
              <td className="py-2 text-right tabular-nums">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

export function MonthlyChart({ points, kind }: { points: MonthlyPoint[]; kind: 'line' | 'bar' }) {
  if (!points.some((point) => point.orderCount > 0)) {
    return <NoData>No orders in the last six months.</NoData>
  }

  const name = kind === 'line' ? 'Spent' : 'Revenue'
  const frame = (
    <>
      <CartesianGrid stroke={GRID} vertical={false} />
      <XAxis dataKey="label" tick={TICK} axisLine={{ stroke: GRID }} tickLine={false} />
      <YAxis
        width={48}
        tick={TICK}
        axisLine={false}
        tickLine={false}
        tickFormatter={(value: number) => compact.format(value)}
      />
      <Tooltip
        {...TOOLTIP}
        cursor={kind === 'line' ? { stroke: GRID } : { fill: '#F6EEE2' }}
        formatter={(value) => [money(Number(value)), name]}
      />
    </>
  )

  return (
    <>
      <ResponsiveContainer width="100%" height={260}>
        {kind === 'line' ? (
          <LineChart data={points} margin={{ top: 8, right: 16 }}>
            {frame}
            <Line
              dataKey="value"
              stroke={SERIES}
              strokeWidth={2}
              dot={{ r: 4, fill: SERIES, stroke: '#FFFFFF', strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        ) : (
          <BarChart data={points} margin={{ top: 8, right: 8 }}>
            {frame}
            <Bar dataKey="value" fill={SERIES} radius={[4, 4, 0, 0]} maxBarSize={24} />
          </BarChart>
        )}
      </ResponsiveContainer>
      <ChartData
        columns={['Month', name]}
        rows={points.map((point) => [point.month, money(point.value)])}
      />
    </>
  )
}

export function StatusChart({ slices }: { slices: StatusSlice[] }) {
  const total = slices.reduce((sum, slice) => sum + slice.count, 0)
  if (total === 0) return <NoData>No orders yet.</NoData>

  // Empty statuses stay in the legend but get no slice.
  const data = slices
    .filter((slice) => slice.count > 0)
    .map((slice) => ({ ...slice, fill: STATUS_COLORS[slice.status] }))

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative h-[240px] min-w-[220px] flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="status"
              innerRadius="62%"
              outerRadius="92%"
              startAngle={90}
              endAngle={-270}
              stroke="#FFFFFF"
              strokeWidth={2}
            />
            <Tooltip {...TOOLTIP} />
          </PieChart>
        </ResponsiveContainer>
        <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-[13px] text-muted">
          <span className="text-[30px] font-semibold leading-tight text-ink">{total}</span>
          orders
        </span>
      </div>
      <ul className="flex min-w-[160px] flex-1 flex-col gap-3 text-[14px]">
        {slices.map((slice) => (
          <li key={slice.status} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-[4px]"
              style={{ backgroundColor: STATUS_COLORS[slice.status] }}
            />
            {slice.status}
            <span className="ml-auto font-semibold tabular-nums">{slice.count}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SellersChart({ perfumes }: { perfumes: TopPerfume[] }) {
  if (perfumes.length === 0) return <NoData>No sales yet.</NoData>

  return (
    <>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart layout="vertical" data={perfumes} margin={{ right: 32 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            width={130}
            interval={0}
            tick={TICK}
            axisLine={{ stroke: GRID }}
            tickLine={false}
          />
          <Tooltip
            {...TOOLTIP}
            cursor={{ fill: '#F6EEE2' }}
            formatter={(value) => [String(value), 'Units sold']}
          />
          <Bar dataKey="unitsSold" fill={SERIES} radius={[0, 4, 4, 0]} maxBarSize={24}>
            <LabelList dataKey="unitsSold" position="right" fill="#2A2420" fontSize={13} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <ChartData
        columns={['Perfume', 'Revenue']}
        rows={perfumes.map((perfume) => [
          `${perfume.name} · ${perfume.brandName}`,
          money(perfume.revenue),
        ])}
      />
    </>
  )
}
