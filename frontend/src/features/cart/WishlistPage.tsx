import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState, Loading, PageHeading } from '../../components/ui/Feedback'
import { ProductVisual } from '../../components/ui/ProductVisual'
import { DANGER_BUTTON } from '../../components/ui/styles'
import { money } from '../../lib/format'
import type { WishlistItem } from '../../types/api'
import { useMoveToCart, useWishlist, useWishlistToggle } from './api'

export default function WishlistPage() {
  const wishlist = useWishlist()

  return (
    <div className="flex flex-col gap-10">
      <PageHeading eyebrow="SAVED FOR LATER" title="Your wishlist" />
      {wishlist.isPending ? (
        <Loading label="Loading your wishlist…" />
      ) : wishlist.isError ? (
        <ErrorState error={wishlist.error} onRetry={() => wishlist.refetch()} />
      ) : wishlist.data.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          action={<Button to="/perfumes">Browse perfumes</Button>}
        >
          Tap the heart on any perfume to keep it here.
        </EmptyState>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-6">
          {wishlist.data.map((item) => (
            <WishlistCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}

function WishlistCard({ item }: { item: WishlistItem }) {
  const product = { id: item.perfumeId, name: item.perfumeName, imageUrl: item.imageUrl }
  const { move, isPending } = useMoveToCart()
  const saved = useWishlistToggle(product)
  const busy = isPending || saved.isPending

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-line bg-white">
      <div className="grid aspect-square min-h-0 grid-rows-[minmax(0,1fr)] place-items-center bg-cream">
        <ProductVisual product={product} decorative className="h-[78%] w-[62%]" />
      </div>
      <div className="flex flex-1 flex-col gap-[6px] p-5">
        <span className="text-[12px] text-muted">{item.brandName}</span>
        <h2 className="font-display text-card font-semibold">
          <Link to={`/perfumes/${item.perfumeSlug}`} className="hover:text-gold-text">
            {item.perfumeName}
          </Link>
        </h2>
        <span className="text-[16px] font-semibold">{money(item.price)}</span>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <Button
            size="sm"
            disabled={busy || item.stockQty === 0}
            aria-label={`Move ${item.perfumeName} to cart`}
            onClick={() => move(item)}
          >
            {item.stockQty === 0 ? 'Sold out' : 'Move to cart'}
          </Button>
          <button
            type="button"
            className={DANGER_BUTTON}
            disabled={busy}
            aria-label={`Remove ${item.perfumeName}`}
            onClick={saved.toggle}
          >
            Remove
          </button>
        </div>
      </div>
    </article>
  )
}
