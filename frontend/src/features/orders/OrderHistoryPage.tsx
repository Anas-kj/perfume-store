import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState, Loading, PageHeading } from '../../components/ui/Feedback'
import { useMyOrders } from './api'
import { OrderRows } from './OrderRows'

export default function OrderHistoryPage() {
  const orders = useMyOrders()

  return (
    <div className="flex flex-col gap-10">
      <PageHeading eyebrow="YOUR PURCHASES" title="Order history" />
      {orders.isPending ? (
        <Loading label="Loading your orders…" />
      ) : orders.isError ? (
        <ErrorState error={orders.error} onRetry={() => orders.refetch()} />
      ) : orders.data.length === 0 ? (
        <EmptyState title="No orders yet" action={<Button to="/perfumes">Browse perfumes</Button>}>
          Your orders and their delivery status will appear here.
        </EmptyState>
      ) : (
        <OrderRows orders={orders.data} />
      )}
    </div>
  )
}
