import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { ErrorState, Loading } from '../../components/ui/Feedback'
import { ProductVisual } from '../../components/ui/ProductVisual'
import { QuantityStepper } from '../../components/ui/QuantityStepper'
import { Eyebrow } from '../../components/ui/SectionHeading'
import { StarRating } from '../../components/ui/StarRating'
import { HeartIcon } from '../../components/ui/icons'
import { cn } from '../../lib/cn'
import { normalizeApiError } from '../../lib/api'
import { CONCENTRATION_LABELS, money, plural } from '../../lib/format'
import { MAX_PER_LINE } from '../../lib/shipping'
import { NotFoundPage } from '../../pages/ErrorPages'
import type { PerfumeDetail } from '../../types/api'
import { useAddToCart, useWishlistToggle } from '../cart/api'
import { usePerfume } from './api'
import { ReviewSection } from './ReviewSection'

export default function PerfumeDetailPage() {
  const { slug = '' } = useParams()
  const perfume = usePerfume(slug)

  if (perfume.isPending) return <Loading />
  if (perfume.isError) {
    return normalizeApiError(perfume.error).status === 404 ? (
      <NotFoundPage />
    ) : (
      <div className="px-[5%] py-14">
        <ErrorState error={perfume.error} onRetry={() => perfume.refetch()} />
      </div>
    )
  }

  // Keyed so the chosen quantity and any review draft reset between perfumes.
  return <PerfumeView key={perfume.data.id} perfume={perfume.data} />
}

function stockLabel({ isActive, stockQty }: PerfumeDetail) {
  if (!isActive) return 'No longer available'
  if (stockQty === 0) return 'Out of stock'
  return stockQty < 10 ? `Only ${stockQty} left` : 'In stock'
}

function PerfumeView({ perfume }: { perfume: PerfumeDetail }) {
  const [quantity, setQuantity] = useState(1)
  const { addToCart, isPending } = useAddToCart()
  const wishlist = useWishlistToggle(perfume)
  const available = perfume.isActive && perfume.stockQty > 0

  const facts = [
    { label: 'STRENGTH', value: CONCENTRATION_LABELS[perfume.concentration] },
    { label: 'SIZE', value: `${perfume.volumeMl} ml` },
    { label: 'COLLECTION', value: perfume.categoryName },
    ...(perfume.brandCountry ? [{ label: 'FROM', value: perfume.brandCountry }] : []),
  ]

  return (
    <div className="px-[5%] py-10 md:py-14">
      <div className="mx-auto flex max-w-content flex-col gap-section">
        <div className="flex flex-col gap-8">
          <Link to="/perfumes" className="text-[14px] text-muted hover:text-ink">
            ← All perfumes
          </Link>

          <div className="flex flex-wrap items-center gap-12">
            <div className="grid aspect-square min-h-0 grid-rows-[minmax(0,1fr)] min-w-0 flex-1 basis-[320px] place-items-center rounded-panel border border-line bg-glow-amber">
              <ProductVisual product={perfume} outlined className="h-[74%] w-[54%]" />
            </div>

            <div className="flex min-w-0 flex-1 basis-[420px] flex-col gap-5">
              <Eyebrow>{perfume.brandName}</Eyebrow>
              <h1 className="font-display text-h2-sm font-medium leading-none md:text-[56px]">
                {perfume.name}
              </h1>
              <a href="#reviews" className="flex items-center gap-3 self-start text-[14px] text-muted">
                <StarRating rating={perfume.averageRating} />
                {perfume.reviewCount > 0
                  ? `${perfume.averageRating.toFixed(1)} · ${plural(perfume.reviewCount, 'review')}`
                  : 'No reviews yet'}
              </a>
              {perfume.description && (
                <p className="max-w-[520px] text-[16px] leading-[1.7] text-muted">
                  {perfume.description}
                </p>
              )}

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

              <div className="mt-2 flex flex-wrap items-center gap-4">
                <span className="text-[26px] font-semibold">{money(perfume.price)}</span>
                <span
                  className={cn(
                    'rounded-full border border-line bg-white px-3 py-[6px] text-[12px] font-semibold',
                    available ? 'text-gold-text' : 'text-error',
                  )}
                >
                  {stockLabel(perfume)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-[14px]">
                {available && (
                  <QuantityStepper
                    label={perfume.name}
                    value={quantity}
                    max={Math.min(perfume.stockQty, MAX_PER_LINE)}
                    onChange={setQuantity}
                  />
                )}
                <Button
                  disabled={!available || isPending}
                  onClick={() => addToCart(perfume, quantity)}
                >
                  Add to cart
                </Button>
                {(perfume.isActive || wishlist.saved) && (
                  <Button
                    variant="secondary"
                    disabled={wishlist.isPending}
                    onClick={wishlist.toggle}
                  >
                    <HeartIcon size={18} filled={wishlist.saved} />
                    {wishlist.saved ? 'Saved' : 'Save'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        <ReviewSection perfume={perfume} />
      </div>
    </div>
  )
}
