import { useState } from 'react'
import { BottleIllustration } from './BottleIllustration'
import { cn } from '../../lib/cn'

const BOTTLE_COLORS = ['#D39A55', '#B5644E', '#7B6290', '#D78A9B']

type ProductVisualProps = {
  product: { id: number; name: string; imageUrl: string | null }
  className?: string
  outlined?: boolean
  decorative?: boolean
}

export function ProductVisual({
  product,
  className,
  outlined,
  decorative = false,
}: ProductVisualProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const { imageUrl } = product

  if (imageUrl && imageUrl !== failedUrl) {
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

export function ProductThumb({ product, className }: Pick<ProductVisualProps, 'product' | 'className'>) {
  return (
    <span className={cn('grid shrink-0 grid-rows-[minmax(0,1fr)] place-items-center rounded-field bg-cream', className ?? 'h-20 w-20')}>
      <ProductVisual product={product} decorative className="h-[78%] w-[52%]" />
    </span>
  )
}
