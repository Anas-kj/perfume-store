import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { ErrorState, Loading } from '../../components/ui/Feedback'
import { Modal } from '../../components/ui/Modal'
import { money } from '../../lib/format'
import { useCart } from './api'
import { LineItems } from './LineItems'

export function CartDrawer({ onClose }: { onClose: () => void }) {
  const cart = useCart()
  const navigate = useNavigate()
  const go = (path: string) => {
    onClose()
    navigate(path)
  }

  return (
    <Modal title="Your cart" variant="drawer" onClose={onClose}>
      {cart.isPending ? (
        <Loading label="Loading your cart…" />
      ) : cart.isError ? (
        <ErrorState error={cart.error} onRetry={() => cart.refetch()} />
      ) : cart.data.items.length === 0 ? (
        <div className="flex flex-col items-start gap-5">
          <p className="text-body text-muted">Your cart is empty.</p>
          <Button size="md" onClick={() => go('/perfumes')}>
            Browse perfumes
          </Button>
        </div>
      ) : (
        <>
          <LineItems items={cart.data.items} onNavigate={onClose} />
          <div className="mt-auto flex flex-col gap-4 border-t border-line pt-6">
            <p className="flex justify-between text-[16px] font-semibold">
              Subtotal <span>{money(cart.data.subtotal)}</span>
            </p>
            <Button onClick={() => go('/checkout')}>Checkout</Button>
            <Button variant="secondary" onClick={() => go('/cart')}>
              View cart
            </Button>
          </div>
        </>
      )}
    </Modal>
  )
}
