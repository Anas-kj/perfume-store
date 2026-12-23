import { money } from '../../lib/format'

/** Subtotal, delivery and total. Shared by the cart, checkout and receipts. */
export function CartTotals({ subtotal, shipping }: { subtotal: number; shipping: number }) {
  return (
    <dl className="flex flex-col gap-3 text-[14px]">
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Subtotal</dt>
        <dd>{money(subtotal)}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Delivery</dt>
        <dd>{shipping === 0 ? 'Free' : money(shipping)}</dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-line pt-4 text-[18px] font-semibold">
        <dt>Total</dt>
        <dd>{money(subtotal + shipping)}</dd>
      </div>
    </dl>
  )
}
