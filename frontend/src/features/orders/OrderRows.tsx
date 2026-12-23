import { Link } from 'react-router-dom'
import { formatDate, money } from '../../lib/format'
import type { RecentOrder } from '../../types/api'
import { StatusBadge } from './StatusBadge'

/** A customer's orders as full-width links. */
export function OrderRows({ orders }: { orders: RecentOrder[] }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-white">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            to={`/account/orders/${order.id}`}
            className="flex items-center gap-6 px-5 py-4 transition-colors hover:bg-ivory md:px-7"
          >
            <span className="flex flex-1 flex-col gap-1">
              <span className="text-[15px] font-semibold">{order.orderNumber}</span>
              <span className="text-[13px] text-muted">{formatDate(order.placedAt)}</span>
            </span>
            <span className="flex flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-6">
              <StatusBadge status={order.status} />
              <span className="text-right text-[15px] font-semibold sm:w-28">
                {money(order.total)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
