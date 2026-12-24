import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState, Loading, PageHeading } from '../../components/ui/Feedback'
import { TEXT_BUTTON } from '../../components/ui/styles'
import { firstName, money } from '../../lib/format'
import { useAuth } from '../auth/useAuth'
import { OrderRows } from '../orders/OrderRows'
import { useCustomerDashboard } from './api'
import { MonthlyChart } from './Charts'
import { Panel, StatTiles } from './parts'

export default function CustomerDashboard() {
  const { user } = useAuth()
  const dashboard = useCustomerDashboard()

  if (dashboard.isPending) return <Loading label="Loading your account…" />
  if (dashboard.isError) {
    return <ErrorState error={dashboard.error} onRetry={() => dashboard.refetch()} />
  }
  const { data } = dashboard

  return (
    <div className="flex flex-col gap-8">
      <PageHeading eyebrow="YOUR ACCOUNT" title={`Welcome back, ${firstName(user?.fullName ?? '')}`} />
      <StatTiles
        stats={[
          { label: 'Orders', value: data.totalOrders },
          { label: 'Total spent', value: money(data.totalSpent) },
          { label: 'In your wishlist', value: data.wishlistCount },
          { label: 'In your cart', value: data.cartCount },
        ]}
      />
      <Panel title="Your spending" subtitle="Last six months, in RM. Unpaid and cancelled orders are left out.">
        <MonthlyChart kind="line" points={data.spendByMonth} />
      </Panel>
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-[28px] font-medium">Recent orders</h2>
          <Link to="/account/orders" className={TEXT_BUTTON}>
            View all →
          </Link>
        </div>
        {data.recentOrders.length > 0 ? (
          <OrderRows orders={data.recentOrders} />
        ) : (
          <EmptyState title="No orders yet" action={<Button to="/perfumes">Browse perfumes</Button>} />
        )}
      </section>
    </div>
  )
}
