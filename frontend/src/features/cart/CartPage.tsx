import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState, Loading, PageHeading } from '../../components/ui/Feedback'
import { ProductThumb } from '../../components/ui/ProductVisual'
import { QuantityStepper } from '../../components/ui/QuantityStepper'
import { DANGER_BUTTON, PANEL_CLASSES } from '../../components/ui/styles'
import { money, plural } from '../../lib/format'
import { FREE_SHIPPING_FROM, MAX_PER_LINE, shippingFor } from '../../lib/shipping'
import type { Cart, CartItem } from '../../types/api'
import { useCart, useClearCart, useRemoveCartItem, useUpdateCartItem } from './api'
import { CartTotals } from './CartTotals'

export default function CartPage() {
  const cart = useCart()

  return (
    <div className="px-[5%] py-10 md:py-14">
      <div className="mx-auto flex max-w-content flex-col gap-10">
        <PageHeading eyebrow="YOUR SELECTION" title="Your cart" />
        {cart.isPending ? (
          <Loading label="Loading your cart…" />
        ) : cart.isError ? (
          <ErrorState error={cart.error} onRetry={() => cart.refetch()} />
        ) : cart.data.items.length === 0 ? (
          <EmptyState title="Your cart is empty" action={<Button to="/perfumes">Browse perfumes</Button>}>
            Saved something earlier? It is waiting in your wishlist.
          </EmptyState>
        ) : (
          <CartContents cart={cart.data} />
        )}
      </div>
    </div>
  )
}

/** Explains why the + button is disabled. */
function limitNote({ quantity, stockQty }: CartItem) {
  if (stockQty === 0) return 'Out of stock — remove it to check out'
  if (quantity > stockQty) return `Only ${stockQty} left — lower the quantity to check out`
  if (quantity === stockQty) return `Only ${stockQty} in stock`
  if (quantity >= MAX_PER_LINE) return `Up to ${MAX_PER_LINE} per order`
  return null
}

function CartContents({ cart }: { cart: Cart }) {
  const update = useUpdateCartItem()
  const remove = useRemoveCartItem()
  const clear = useClearCart()
  const busy = update.isPending || remove.isPending || clear.isPending
  const blocked = cart.items.some((item) => item.quantity > item.stockQty)
  const missing = FREE_SHIPPING_FROM - cart.subtotal

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <section aria-label="Cart items" className={`${PANEL_CLASSES} min-w-0 flex-1`}>
        <div className="flex items-center justify-between border-b border-line pb-3">
          <span className="text-[14px] text-muted">{plural(cart.totalQuantity, 'item')}</span>
          <button
            type="button"
            className={DANGER_BUTTON}
            disabled={busy}
            onClick={() => clear.mutate(undefined)}
          >
            Clear cart
          </button>
        </div>
        <ul className="divide-y divide-line">
          {cart.items.map((item) => {
            const note = limitNote(item)
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-5 py-6 last:pb-0">
                <ProductThumb
                  product={{ id: item.perfumeId, name: item.perfumeName, imageUrl: item.imageUrl }}
                  className="h-24 w-24"
                />
                <div className="flex min-w-0 flex-1 basis-[200px] flex-col gap-1">
                  <span className="text-[12px] text-muted">
                    {item.brandName} · {item.volumeMl} ml
                  </span>
                  <Link
                    to={`/perfumes/${item.perfumeSlug}`}
                    className="font-display text-card font-semibold hover:text-gold-text"
                  >
                    {item.perfumeName}
                  </Link>
                  <span className="text-[13px] text-muted">{money(item.unitPrice)} each</span>
                  {note && <span className="text-[13px] text-gold-text">{note}</span>}
                </div>
                <QuantityStepper
                  label={item.perfumeName}
                  value={item.quantity}
                  max={Math.min(item.stockQty, MAX_PER_LINE)}
                  disabled={busy || item.stockQty === 0}
                  onChange={(quantity) => update.mutate({ id: item.id, quantity })}
                />
                <div className="flex w-24 flex-col items-end">
                  <span className="font-semibold">{money(item.lineTotal)}</span>
                  <button
                    type="button"
                    className={DANGER_BUTTON}
                    aria-label={`Remove ${item.perfumeName}`}
                    disabled={busy}
                    onClick={() => remove.mutate(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <aside className={`${PANEL_CLASSES} flex flex-col gap-6 lg:w-[380px]`}>
        <h2 className="font-display text-[28px] font-medium">Order summary</h2>
        <CartTotals subtotal={cart.subtotal} shipping={shippingFor(cart.subtotal)} />
        <div className="flex flex-col gap-2 text-[13px] text-muted">
          {missing > 0
            ? `Add ${money(missing)} more for free delivery`
            : 'Your order qualifies for free delivery'}
          <span aria-hidden="true" className="h-[6px] overflow-hidden rounded-full bg-track">
            <span
              className="block h-full rounded-full bg-gold transition-all"
              style={{ width: `${Math.min(100, (cart.subtotal / FREE_SHIPPING_FROM) * 100)}%` }}
            />
          </span>
        </div>
        {blocked || busy ? (
          <Button disabled>{busy ? 'Updating…' : 'Checkout'}</Button>
        ) : (
          <Button to="/checkout">Checkout</Button>
        )}
      </aside>
    </div>
  )
}
