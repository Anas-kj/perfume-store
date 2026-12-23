import { useAddToCart } from '../../features/cart/api'
import { usePerfumes } from '../../features/catalog/api'
import { CONCENTRATION_LABELS, money } from '../../lib/format'
import { ProductVisual } from '../ui/ProductVisual'
import { Button } from '../ui/Button'
import { Eyebrow } from '../ui/SectionHeading'

/** Features whichever perfume was added to the catalogue last. */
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

          <dl className="mt-1 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="flex flex-col gap-[6px] rounded-field border border-line bg-ivory p-4"
              >
                <dt className="text-[11px] tracking-column text-subtle">{fact.label}</dt>
                <dd className="text-[15px]">{fact.value}</dd>
              </div>
            ))}
          </dl>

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
