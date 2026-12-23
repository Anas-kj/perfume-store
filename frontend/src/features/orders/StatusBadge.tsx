import type { OrderStatus } from '../../types/api'
import { STATUS_COLORS } from './status'

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-white px-3 py-[6px] text-[12px] font-semibold text-ink">
      <span
        aria-hidden="true"
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: STATUS_COLORS[status] }}
      />
      {status}
    </span>
  )
}
