import { useState } from 'react'
import type { Product } from '../../data/products'
import { ProductVisual } from '../ui/ProductVisual'
import { Button } from '../ui/Button'
import { HeartIcon } from '../ui/icons'

export function ProductCard({ product }: { product: Product }) {
  const [wishlisted, setWishlisted] = useState(false)

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-line bg-white">
      <div className="relative grid aspect-square place-items-center bg-cream">
        <span className="absolute left-[14px] top-[14px] rounded-full border border-line bg-white px-[10px] py-[6px] text-[11px] font-semibold tracking-tag text-ink">
          {product.tag}
        </span>

        <button
          type="button"
          onClick={() => setWishlisted((current) => !current)}
          aria-pressed={wishlisted}
          aria-label={
            wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
          }
          className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-white text-ink"
        >
          <HeartIcon size={18} filled={wishlisted} className={wishlisted ? 'text-gold-text' : undefined} />
        </button>

        <ProductVisual product={product} decorative className="max-h-[78%] w-[62%]" />
      </div>

      <div className="flex flex-1 flex-col gap-[6px] p-5">
        <span className="text-[12px] text-muted">{product.type}</span>
        <h3 className="font-display text-card font-semibold">{product.name}</h3>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-[16px] font-semibold">{product.price}</span>
          <Button size="sm" aria-label={`Add ${product.name} to cart`}>
            Add to cart
          </Button>
        </div>
      </div>
    </article>
  )
}
