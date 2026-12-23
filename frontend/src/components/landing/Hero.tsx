import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'
import { Eyebrow } from '../ui/SectionHeading'
import { ProductVisual } from '../ui/ProductVisual'
import { cn } from '../../lib/cn'
import { productById } from '../../data/products'

type Slide = {
  eyebrow: string
  titleLines: [string, string]
  body: string
  /** The product shown alongside the copy; supplies the bottle colour and label. */
  productId: string
}

const SLIDES: Slide[] = [
  {
    eyebrow: 'NEW · THE AMBER EDIT',
    titleLines: ['Scents that stay', 'long after you leave.'],
    body: 'Long-lasting Arabian and designer-inspired perfumes, bukhoor and home fragrances — blended for warm days and long nights.',
    productId: 'amber-dusk',
  },
  {
    eyebrow: 'BEST SELLER · NOIR SAFFRON',
    titleLines: ['Warm spice,', 'worn like a signature.'],
    body: 'Saffron and leather over a slow-burning amber base — a bold evening scent that holds from dinner through to the drive home.',
    productId: 'noir-saffron',
  },
  {
    eyebrow: 'NEW · VELVET OUD',
    titleLines: ['Oud, softened', 'for the evening.'],
    body: 'A deep, smoky oud rounded out with plum and vanilla — our most-requested extrait, bottled at 80 ml.',
    productId: 'velvet-oud',
  },
  {
    eyebrow: 'TRENDING · ROSE MAJLIS',
    titleLines: ['Rose, the way', 'a majlis remembers it.'],
    body: 'Turkish rose over sweet oud and musk — light enough for the day, warm enough to stay past midnight.',
    productId: 'rose-majlis',
  },
]

const SLIDE_INTERVAL_MS = 6000

export function Hero() {
  const [index, setIndex] = useState(0)
  const slide = SLIDES[index]
  const product = productById(slide.productId)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches) return

    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % SLIDES.length),
      SLIDE_INTERVAL_MS,
    )
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section
      id="top"
      aria-label="Featured fragrances"
      aria-roledescription="carousel"
      className="bg-cream px-[5%]"
    >
      <div className="mx-auto flex max-w-content flex-wrap items-center gap-12 pb-14 pt-[72px]">
        <div className="flex min-w-0 flex-1 basis-[480px] flex-col gap-6">
          <Eyebrow>{slide.eyebrow}</Eyebrow>
          <h1 className="font-display text-h1-sm font-medium tracking-[-0.01em] md:text-[64px] md:leading-[0.98] xl:text-h1">
            {slide.titleLines[0]}
            <br />
            {slide.titleLines[1]}
          </h1>
          <p className="max-w-copy text-body-lg text-muted">{slide.body}</p>

          <div className="mt-2 flex flex-wrap gap-[14px]">
            <Button href="#bestsellers">Explore the collection</Button>
            <Button href="#spotlight" variant="secondary">
              Find your scent
            </Button>
          </div>

          <div className="mt-7 flex items-center gap-[10px]">
            {SLIDES.map((item, slideIndex) => {
              const active = slideIndex === index
              return (
                <button
                  key={item.productId}
                  type="button"
                  onClick={() => setIndex(slideIndex)}
                  aria-label={`Show slide ${slideIndex + 1} of ${SLIDES.length}`}
                  aria-current={active ? 'true' : undefined}
                  className="-my-5 py-5"
                >
                  <span
                    className={cn(
                      'block h-[3px] rounded-sm transition-all',
                      active ? 'w-9 bg-gold' : 'w-[18px] bg-line-strong',
                    )}
                  />
                </button>
              )
            })}
            <span className="ml-3 text-[12px] tracking-[0.1em] text-subtle">
              {String(index + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 basis-[420px] justify-center">
          <div className="grid aspect-square w-full max-w-[520px] place-items-center rounded-full border border-line bg-glow-amber">
            <ProductVisual product={product} outlined className="max-h-[74%] w-[62%]" />
          </div>
        </div>
      </div>
    </section>
  )
}
