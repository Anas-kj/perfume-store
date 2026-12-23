import { toast } from 'sonner'
import { COMPACT_INPUT_CLASSES } from '../../components/ui/styles'
import { errorMessage } from '../../lib/api'
import type { OrderStatus, OrderSummary } from '../../types/api'
import { useUpdateOrderStatus } from './api'
import { NEXT_STATUSES } from './status'

/** Offers only the statuses an order may legally move to. */
export function StatusSelect({
  order,
}: {
  order: Pick<OrderSummary, 'id' | 'orderNumber' | 'status'>
}) {
  const update = useUpdateOrderStatus()
  const next = NEXT_STATUSES[order.status]

  if (next.length === 0) return <span className="text-[13px] text-subtle">Final</span>

  return (
    <select
      value=""
      disabled={update.isPending}
      aria-label={`Change status of ${order.orderNumber}`}
      className={`${COMPACT_INPUT_CLASSES} min-w-[140px]`}
      onChange={(event) => {
        const status = event.target.value as OrderStatus
        update.mutate(
          { id: order.id, status },
          {
            onSuccess: () => toast.success(`${order.orderNumber} is now ${status.toLowerCase()}`),
            onError: (error) => toast.error(errorMessage(error)),
          },
        )
      }}
    >
      <option value="" disabled>
        Move to…
      </option>
      {next.map((status) => (
        <option key={status}>{status}</option>
      ))}
    </select>
  )
}
