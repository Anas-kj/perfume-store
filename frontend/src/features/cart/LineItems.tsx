import { Link } from 'react-router-dom'
import { ProductThumb } from '../../components/ui/ProductVisual'
import { money } from '../../lib/format'
import type { CartItem, OrderItem } from '../../types/api'

/** Read-only product lines for the drawer, checkout summary and receipts. */
export function LineItems({
  items,
  onNavigate,
}: {
  items: (CartItem | OrderItem)[]
  onNavigate?: () => void
}) {
  return (
    <ul className="flex flex-col divide-y divide-line">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
          <ProductThumb
            product={{ id: item.perfumeId, name: item.perfumeName, imageUrl: item.imageUrl }}
            className="h-16 w-16"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Link
              to={`/perfumes/${item.perfumeSlug}`}
              onClick={onNavigate}
              className="font-display text-[20px] font-semibold leading-tight hover:text-gold-text"
            >
              {item.perfumeName}
            </Link>
            <span className="text-[13px] text-muted">
              {item.quantity} × {money(item.unitPrice)}
            </span>
          </div>
          <span className="text-[14px] font-semibold">{money(item.lineTotal)}</span>
        </li>
      ))}
    </ul>
  )
}
