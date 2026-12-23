import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '../../components/ui/DataTable'
import { EmptyState, ErrorState, Loading, PageHeading } from '../../components/ui/Feedback'
import { Pagination } from '../../components/ui/Pagination'
import { COMPACT_INPUT_CLASSES } from '../../components/ui/styles'
import { formatDate, money } from '../../lib/format'
import { ORDER_STATUSES } from '../../types/api'
import { useAllOrders } from './api'
import { StatusBadge } from './StatusBadge'
import { StatusSelect } from './StatusSelect'

export default function OrdersAdmin() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const orders = useAllOrders(status, page)

  // Moving the last order off a filtered page leaves that page empty, so step back.
  if (orders.data && !orders.isPlaceholderData && page > 1 && page > orders.data.totalPages) {
    setPage(Math.max(1, orders.data.totalPages))
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <PageHeading eyebrow="FULFILMENT" title="Orders" />
        <label className="flex items-center gap-3 whitespace-nowrap text-[14px] text-muted">
          Status
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
            className={COMPACT_INPUT_CLASSES}
          >
            <option value="">All orders</option>
            {ORDER_STATUSES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>

      {orders.isPending ? (
        <Loading label="Loading orders…" />
      ) : orders.isError ? (
        <ErrorState error={orders.error} onRetry={() => orders.refetch()} />
      ) : orders.data.items.length === 0 ? (
        <EmptyState title="No orders here">Choose another status to see more.</EmptyState>
      ) : (
        <>
          <DataTable
            caption="Customer orders"
            columns={['Order', 'Customer', 'Items', 'Total', 'Status', 'Next step']}
          >
            {orders.data.items.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link
                    to={`/admin/orders/${order.id}`}
                    className="font-semibold hover:text-gold-text"
                  >
                    {order.orderNumber}
                  </Link>
                  <span className="block text-[13px] text-muted">{formatDate(order.placedAt)}</span>
                </td>
                <td>
                  {order.customerName}
                  <span className="block text-[13px] text-muted">{order.customerEmail}</span>
                </td>
                <td>{order.itemCount}</td>
                <td className="whitespace-nowrap">{money(order.total)}</td>
                <td>
                  <StatusBadge status={order.status} />
                </td>
                <td>
                  <StatusSelect order={order} />
                </td>
              </tr>
            ))}
          </DataTable>
          <Pagination page={page} totalPages={orders.data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  )
}
