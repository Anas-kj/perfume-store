import { Link, useLocation, useParams } from 'react-router-dom'
import { ErrorState, Loading, PageHeading } from '../../components/ui/Feedback'
import { PANEL_CLASSES } from '../../components/ui/styles'
import { cn } from '../../lib/cn'
import { formatDate } from '../../lib/format'
import type { OrderStatus } from '../../types/api'
import { CartTotals } from '../cart/CartTotals'
import { LineItems } from '../cart/LineItems'
import { useOrder } from './api'
import { StatusBadge } from './StatusBadge'
import { StatusSelect } from './StatusSelect'

export default function OrderDetailPage({ admin = false }: { admin?: boolean }) {
  const { id = '' } = useParams()
  const justPlaced = (useLocation().state as { justPlaced?: boolean } | null)?.justPlaced
  const order = useOrder(id)

  if (order.isPending) return <Loading label="Loading order…" />
  if (order.isError) return <ErrorState error={order.error} onRetry={() => order.refetch()} />

  const { data } = order

  return (
    <div className="flex flex-col gap-8">
      <Link
        to={admin ? '/admin/orders' : '/account/orders'}
        className="self-start text-[14px] text-muted hover:text-ink"
      >
        ← All orders
      </Link>
      <PageHeading
        eyebrow={data.orderNumber}
        title={justPlaced ? 'Thank you for your order' : 'Order details'}
      >
        Placed on {formatDate(data.placedAt)}
        {admin && ` by ${data.customerName} (${data.customerEmail})`}
      </PageHeading>

      <section className={`${PANEL_CLASSES} flex flex-col gap-6`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-[28px] font-medium">Progress</h2>
          <div className="flex items-center gap-4">
            <StatusBadge status={data.status} />
            {admin && <StatusSelect order={data} />}
          </div>
        </div>
        <Timeline status={data.status} />
      </section>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <section className={`${PANEL_CLASSES} flex min-w-0 flex-1 flex-col gap-6`}>
          <h2 className="font-display text-[28px] font-medium">Items</h2>
          <LineItems items={data.items} />
        </section>
        <aside className={`${PANEL_CLASSES} flex flex-col gap-6 lg:w-[380px]`}>
          <h2 className="font-display text-[28px] font-medium">Receipt</h2>
          <CartTotals subtotal={data.subtotal} shipping={data.shippingFee} />
          <div className="flex flex-col gap-2 border-t border-line pt-5 text-[14px]">
            <span className="text-muted">Deliver to</span>
            <address className="whitespace-pre-line break-words not-italic leading-relaxed">
              {data.shippingAddress}
            </address>
          </div>
        </aside>
      </div>
    </div>
  )
}

const FULFILMENT: OrderStatus[] = ['Pending', 'Paid', 'Shipped', 'Delivered']

function Timeline({ status }: { status: OrderStatus }) {
  if (status === 'Cancelled') {
    return (
      <p className="text-body text-muted">
        This order was cancelled and its items went back into stock.
      </p>
    )
  }

  const current = FULFILMENT.indexOf(status)
  return (
    <ol className="grid grid-cols-4 gap-2">
      {FULFILMENT.map((step, index) => (
        <li
          key={step}
          aria-current={index === current ? 'step' : undefined}
          className={cn(
            'flex flex-col gap-3 border-t-[3px] pt-3 text-[13px]',
            index <= current ? 'border-gold text-ink' : 'border-line text-subtle',
            index === current && 'font-semibold',
          )}
        >
          {step}
          {index < current && <span className="sr-only">(done)</span>}
        </li>
      ))}
    </ol>
  )
}
