import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState, Loading, PageHeading } from '../../components/ui/Feedback'
import { Field } from '../../components/ui/Field'
import { PANEL_CLASSES, TEXTAREA_CLASSES } from '../../components/ui/styles'
import { api, applyApiErrors } from '../../lib/api'
import { shippingFor } from '../../lib/shipping'
import type { OrderDetail } from '../../types/api'
import { useCart } from './api'
import { CartTotals } from './CartTotals'
import { LineItems } from './LineItems'

const schema = z.object({
  shippingAddress: z
    .string()
    .trim()
    .min(10, 'Enter your full address (at least 10 characters)')
    .max(500, 'Address must be 500 characters or fewer'),
})
type FormValues = z.infer<typeof schema>

export default function CheckoutPage() {
  const cart = useCart()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { shippingAddress: '' },
  })

  const order = useMutation({
    mutationFn: async (values: FormValues) =>
      (await api.post<OrderDetail>('/orders', values)).data,
    onSuccess: (placed) => {
      navigate(`/account/orders/${placed.id}`, { replace: true, state: { justPlaced: true } })
      // Stock, cart, order history and dashboards have all changed.
      void queryClient.invalidateQueries()
    },
    onError: (error) => {
      applyApiErrors(error, setError, ['shippingAddress'])
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })

  // The redirect happens as soon as the order lands, so never offer the form again after success.
  const placing = order.isPending || order.isSuccess

  return (
    <div className="px-[5%] py-10 md:py-14">
      <div className="mx-auto flex max-w-content flex-col gap-10">
        <PageHeading eyebrow="ALMOST THERE" title="Checkout" />
        {cart.isPending ? (
          <Loading />
        ) : cart.isError ? (
          <ErrorState error={cart.error} onRetry={() => cart.refetch()} />
        ) : cart.data.items.length === 0 && !placing ? (
          <EmptyState title="Your cart is empty" action={<Button to="/perfumes">Browse perfumes</Button>} />
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit((values) => {
              if (!placing) order.mutate(values)
            })}
            className="flex flex-col gap-6 lg:flex-row lg:items-start"
          >
            <section className={`${PANEL_CLASSES} flex min-w-0 flex-1 flex-col gap-5`}>
              <h2 className="font-display text-[28px] font-medium">Delivery address</h2>
              <Field
                label="Shipping address"
                hint="Unit, street, city, postcode and state"
                error={errors.shippingAddress?.message}
              >
                {(ids) => (
                  <textarea
                    autoComplete="street-address"
                    className={TEXTAREA_CLASSES}
                    {...ids}
                    {...register('shippingAddress')}
                  />
                )}
              </Field>
              <Link to="/cart" className="self-start text-[14px] text-muted hover:text-ink">
                ← Back to cart
              </Link>
            </section>

            <aside className={`${PANEL_CLASSES} flex flex-col gap-6 lg:w-[420px]`}>
              <h2 className="font-display text-[28px] font-medium">Order summary</h2>
              <LineItems items={cart.data.items} />
              <CartTotals
                subtotal={cart.data.subtotal}
                shipping={shippingFor(cart.data.subtotal)}
              />
              {errors.root && (
                <p role="alert" className="text-[13px] text-error">
                  {errors.root.message}
                </p>
              )}
              <Button type="submit" disabled={placing}>
                {placing ? 'Placing order…' : 'Place order'}
              </Button>
            </aside>
          </form>
        )}
      </div>
    </div>
  )
}
