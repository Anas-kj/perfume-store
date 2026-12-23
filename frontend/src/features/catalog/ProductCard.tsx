import { Link } from 'react-router-dom'
import type { Perfume } from '../../types/api'
import { CONCENTRATION_LABELS, money } from '../../lib/format'
import { ProductVisual } from '../../components/ui/ProductVisual'
import { Button } from '../../components/ui/Button'
import { HeartIcon, StarIcon } from '../../components/ui/icons'
import { useAddToCart, useWishlistToggle } from '../cart/api'

function badgeFor(perfume: Perfume) {
  if (perfume.stockQty === 0) return 'SOLD OUT'
  if (perfume.stockQty < 10) return `ONLY ${perfume.stockQty} LEFT`
  return perfume.categoryName.toUpperCase()
}

export function ProductCard({ perfume }: { perfume: Perfume }) {
  const { addToCart, isPending } = useAddToCart()
  const wishlist = useWishlistToggle(perfume)

  return (
    <article className="relative flex flex-col overflow-hidden rounded-card border border-line bg-white">
      <div className="relative grid aspect-square min-h-0 grid-rows-[minmax(0,1fr)] place-items-center bg-cream">
        <span className="absolute left-[14px] top-[14px] rounded-full border border-line bg-white px-[10px] py-[6px] text-[11px] font-semibold tracking-tag text-ink">
          {badgeFor(perfume)}
        </span>

        <button
          type="button"
          onClick={wishlist.toggle}
          disabled={wishlist.isPending}
          aria-pressed={wishlist.saved}
          aria-label={`${perfume.name} in wishlist`}
          className="absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-white text-ink"
        >
          <HeartIcon
            size={18}
            filled={wishlist.saved}
            className={wishlist.saved ? 'text-gold-text' : undefined}
          />
        </button>

        <ProductVisual product={perfume} decorative className="h-[78%] w-[62%]" />
      </div>

      <div className="flex flex-1 flex-col gap-[6px] p-5">
        <span className="text-[12px] text-muted">
          {CONCENTRATION_LABELS[perfume.concentration]} · {perfume.volumeMl} ml
        </span>
        <h3 className="font-display text-card font-semibold">
          {/* The stretched link makes the whole card clickable without nesting buttons in it. */}
          <Link to={`/perfumes/${perfume.slug}`} className="after:absolute after:inset-0">
            {perfume.name}
          </Link>
        </h3>
        <span className="flex items-center justify-between gap-2 text-[13px] text-muted">
          {perfume.brandName}
          {perfume.reviewCount > 0 && (
            <span className="flex items-center gap-1">
              <StarIcon size={14} className="text-gold-text" />
              <span className="sr-only">Rated</span>
              {perfume.averageRating.toFixed(1)} ({perfume.reviewCount})
            </span>
          )}
        </span>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span className="text-[16px] font-semibold">{money(perfume.price)}</span>
          <Button
            size="sm"
            className="relative z-10"
            aria-label={`Add ${perfume.name} to cart`}
            disabled={isPending || perfume.stockQty === 0}
            onClick={() => addToCart(perfume)}
          >
            {perfume.stockQty === 0 ? 'Sold out' : 'Add to cart'}
          </Button>
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col overflow-hidden rounded-card border border-line bg-white"
    >
      <div className="aspect-square bg-cream" />
      <div className="flex flex-col gap-3 p-5">
        <div className="h-3 w-1/2 rounded-full bg-track" />
        <div className="h-6 w-3/4 rounded-full bg-track" />
        <div className="mt-3 h-11 rounded-full bg-track" />
      </div>
    </div>
  )
}
