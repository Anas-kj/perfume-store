import { Link } from 'react-router-dom'
import { ErrorState, Loading, PageHeading } from '../../components/ui/Feedback'
import { TEXT_BUTTON } from '../../components/ui/styles'
import { money } from '../../lib/format'
import { useAdminDashboard } from './api'
import { MonthlyChart, SellersChart, StatusChart } from './Charts'
import { Panel, StatTiles } from './parts'

export default function AdminDashboard() {
  const dashboard = useAdminDashboard()

  if (dashboard.isPending) return <Loading label="Loading dashboard…" />
  if (dashboard.isError) {
    return <ErrorState error={dashboard.error} onRetry={() => dashboard.refetch()} />
  }
  const { data } = dashboard

  return (
    <div className="flex flex-col gap-8">
      <PageHeading eyebrow="STORE OVERVIEW" title="Dashboard" />
      <StatTiles
        stats={[
          { label: 'Revenue this month', value: money(data.revenueThisMonth) },
          { label: 'Revenue, all time', value: money(data.revenueAllTime) },
          { label: 'Orders', value: data.totalOrders },
          { label: 'Customers', value: data.totalCustomers },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Revenue by month" subtitle="Last six months, in RM">
          <MonthlyChart kind="bar" points={data.revenueByMonth} />
        </Panel>
        <Panel
          title="Orders by status"
          action={
            <Link to="/admin/orders" className={TEXT_BUTTON}>
              Manage orders →
            </Link>
          }
        >
          <StatusChart slices={data.ordersByStatus} />
        </Panel>
        <Panel title="Top five sellers" subtitle="By units sold">
          <SellersChart perfumes={data.topPerfumes} />
        </Panel>
        <Panel
          title="Low stock"
          subtitle="Fewer than 10 left"
          action={
            <Link to="/admin/perfumes" className={TEXT_BUTTON}>
              Restock →
            </Link>
          }
        >
          {data.lowStock.length === 0 ? (
            <p className="py-14 text-center text-body text-muted">Everything is well stocked.</p>
          ) : (
            <table className="w-full text-left text-[14px]">
              <thead className="text-[13px] text-muted">
                <tr>
                  <th className="pb-2 font-medium">Perfume</th>
                  <th className="pb-2 font-medium">Brand</th>
                  <th className="pb-2 text-right font-medium">Left</th>
                </tr>
              </thead>
              <tbody>
                {data.lowStock.map((perfume) => (
                  <tr key={perfume.perfumeId} className="border-t border-line">
                    <td className="py-2">{perfume.name}</td>
                    <td className="py-2 text-muted">{perfume.brandName}</td>
                    <td className="py-2 text-right font-semibold tabular-nums text-error">
                      {perfume.stockQty}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>
    </div>
  )
}
