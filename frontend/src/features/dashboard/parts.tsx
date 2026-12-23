import type { ReactNode } from 'react'
import { PANEL_CLASSES } from '../../components/ui/styles'

export function StatTiles({ stats }: { stats: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-5">
      {stats.map((stat) => (
        <div key={stat.label} className={`${PANEL_CLASSES} flex flex-col gap-2`}>
          <dt className="text-[13px] text-muted">{stat.label}</dt>
          <dd className="text-[30px] font-semibold leading-tight">{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Panel({
  title,
  subtitle,
  action,
  children,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className={`${PANEL_CLASSES} flex min-w-0 flex-col gap-5`}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-[28px] font-medium leading-tight">{title}</h2>
          {subtitle && <p className="text-[13px] text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
