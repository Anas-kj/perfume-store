import type { Product } from '../../data/products'
import { BottleIllustration } from './BottleIllustration'
import { cn } from '../../lib/cn'

type ProductVisualProps = {
  product: Product
  /** Sizing classes; applied to the photo or the illustration alike. */
  className?: string
  /** Illustration fallback only. */
  outlined?: boolean
  /** True where the surrounding card already names the product. */
  decorative?: boolean
}

/**
 * A product's photo, falling back to the bottle illustration until one exists.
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
  if (product.imageSrc) {
    return (
      <img
        src={product.imageSrc}
        alt={decorative ? '' : product.name}
        loading="lazy"
        className={cn('object-contain mix-blend-multiply brightness-[1.03]', className)}
      />
    )
  }

  return (
    <BottleIllustration
      color={product.color}
      label={decorative ? undefined : product.name}
      outlined={outlined}
      className={className}
    />
  )
}
