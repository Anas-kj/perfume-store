import { Logo } from '../../components/ui/Logo'
import { ProductVisual } from '../../components/ui/ProductVisual'

const PANEL_BOTTLE = {
  id: 0,
  name: 'Guidance 46',
  imageUrl: '/products/amouage-guidance-46.webp',
}

export function AuthAside() {
  return (
    <aside className="flex flex-1 basis-[480px] flex-col justify-between gap-12 bg-cream px-[6%] py-12">
      <Logo />

      <div className="flex justify-center">
        <div className="grid aspect-square min-h-0 grid-rows-[minmax(0,1fr)] w-full max-w-[360px] place-items-center rounded-full border border-line bg-glow-amber">
          <ProductVisual product={PANEL_BOTTLE} decorative outlined className="h-[70%] w-[56%]" />
        </div>
      </div>

      <div className="flex max-w-[460px] flex-col gap-[14px]">
        <h2 className="font-display text-[36px] font-medium leading-tight md:text-[44px]">
          Your scent wardrobe, saved.
        </h2>
        <p className="text-body text-muted">
          Track your orders, keep a wishlist and pick up your cart on any device.
        </p>
      </div>
    </aside>
  )
}
