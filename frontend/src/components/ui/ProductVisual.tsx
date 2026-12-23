import { useState } from 'react'
import { BottleIllustration } from './BottleIllustration'
import { cn } from '../../lib/cn'

const BOTTLE_COLORS = ['#D39A55', '#B5644E', '#7B6290', '#D78A9B']

type ProductVisualProps = {
  product: { id: number; name: string; imageUrl: string | null }
  /** Sizing classes; applied to the photo or the illustration alike. */
  className?: string
  /** Illustration fallback only. */
  outlined?: boolean
  /** True where the surrounding card already names the product. */
  decorative?: boolean
}

/**
 * A product's photo, falling back to the bottle illustration when there is none
 * or it fails to load. Databases seeded before December 24 hold picsum.photos
 * links, which return random unrelated pictures, so those count as "none".
 *
 * Photos are shot on white, so `mix-blend-multiply` drops their background into
 * the panel behind them instead of showing a pale rectangle. The slight
 * brightness lift first clips off-white studio backgrounds (one of the current
 * shots sits at 250/255) to pure white, so nothing shows a seam.
 */
export function ProductVisual({
  product,
  className,
  outlined,
  decorative = false,
}: ProductVisualProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const { imageUrl } = product

  if (imageUrl && imageUrl !== failedUrl && !imageUrl.startsWith('https://picsum.photos/')) {
    return (
      <img
        src={imageUrl}
        alt={decorative ? '' : product.name}
        loading="lazy"
        onError={() => setFailedUrl(imageUrl)}
        className={cn('object-contain mix-blend-multiply brightness-[1.03]', className)}
      />
    )
  }

  return (
    <BottleIllustration
      color={BOTTLE_COLORS[product.id % BOTTLE_COLORS.length]}
      label={decorative ? undefined : product.name}
      outlined={outlined}
      className={className}
    />
  )
}

/** Small square used in cart lines, orders and admin tables. */
export function ProductThumb({ product, className }: Pick<ProductVisualProps, 'product' | 'className'>) {
  return (
    <span className={cn('grid shrink-0 grid-rows-[minmax(0,1fr)] place-items-center rounded-field bg-cream', className ?? 'h-20 w-20')}>
      <ProductVisual product={product} decorative className="h-[78%] w-[52%]" />
    </span>
  )
}
