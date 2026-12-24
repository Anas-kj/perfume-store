import { useAddToCart } from '../cart/api'
import { usePerfumes } from '../catalog/api'
import { CONCENTRATION_LABELS, money } from '../../lib/format'
import { FactList } from '../../components/ui/FactList'
import { ProductVisual } from '../../components/ui/ProductVisual'
import { Button } from '../../components/ui/Button'
import { Eyebrow } from '../../components/ui/SectionHeading'

export function Spotlight() {
  const featured = usePerfumes({ sort: 'newest', pageSize: 1 }).data?.items[0]
  const { addToCart, isPending } = useAddToCart()
  if (!featured) return null

  const facts = [
    { label: 'STRENGTH', value: CONCENTRATION_LABELS[featured.concentration] },
    { label: 'SIZE', value: `${featured.volumeMl} ml` },
    { label: 'COLLECTION', value: featured.categoryName },
  ]

  return (
    <section id="spotlight" className="px-[5%] py-section">
      <div className="mx-auto flex max-w-content flex-wrap items-center gap-12 rounded-panel border border-line bg-white p-8 md:p-panel">
        <div className="grid aspect-square min-h-0 grid-rows-[minmax(0,1fr)] min-w-0 flex-1 basis-[320px] place-items-center rounded-tile bg-glow-violet">
          <ProductVisual product={featured} outlined className="h-[72%] w-[54%]" />
        </div>

        <div className="flex min-w-0 flex-1 basis-[420px] flex-col gap-5">
          <Eyebrow>FRAGRANCE SPOTLIGHT</Eyebrow>
          <h2 className="font-display text-h2-sm font-medium leading-none md:text-[56px]">
            {featured.name}
          </h2>
          <p className="font-display text-[24px] italic text-gold-text">
            New from {featured.brandName}.
          </p>

          <FactList facts={facts} />

          <div className="mt-2 flex flex-wrap items-center gap-[14px]">
            <span className="mr-[10px] text-[26px] font-semibold">{money(featured.price)}</span>
            <Button
              aria-label={`Add ${featured.name} to cart`}
              disabled={isPending || featured.stockQty === 0}
              onClick={() => addToCart(featured)}
            >
              {featured.stockQty === 0 ? 'Sold out' : 'Add to cart'}
            </Button>
            <Button to={`/perfumes/${featured.slug}`} variant="secondary">
              View details
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
