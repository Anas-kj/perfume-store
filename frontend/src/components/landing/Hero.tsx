import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'
import { Eyebrow } from '../ui/SectionHeading'
import { ProductVisual } from '../ui/ProductVisual'
import { cn } from '../../lib/cn'

type Slide = {
  eyebrow: string
  titleLines: [string, string]
  body: string
  /** The perfume shown alongside the copy. Slug must match the seeded catalogue. */
  product: { id: number; name: string; slug: string; imageUrl: string | null }
}

const SLIDES: Slide[] = [
  {
    eyebrow: 'NEW · AMOUAGE GUIDANCE 46',
    titleLines: ['Scents that stay', 'long after you leave.'],
    body: 'Fine perfumes from Amouage, Creed, Kilian and more — chosen for warm days and long nights.',
    product: {
      id: 0,
      name: 'Guidance 46',
      slug: 'guidance-46',
      imageUrl: '/products/amouage-guidance-46.webp',
    },
  },
  {
    eyebrow: 'BEST SELLER · CREED AVENTUS',
    titleLines: ['Bright fruit,', 'worn like a signature.'],
    body: 'Pineapple, bergamot and blackcurrant over smoky birch and musk.',
    product: {
      id: 1,
      name: 'Aventus',
      slug: 'aventus',
      imageUrl: '/products/creed-aventus.webp',
    },
  },
  {
    eyebrow: 'AMOUAGE · INTERLUDE',
    titleLines: ['Incense, turned up', 'for the evening.'],
    body: 'Smoky frankincense, amber and leather that hold from dinner through to the drive home.',
    product: {
      id: 2,
      name: 'Interlude',
      slug: 'interlude',
      imageUrl: '/products/amouage-interlude.webp',
    },
  },
  {
    eyebrow: 'AMOUAGE · CRIMSON ROCKS',
    titleLines: ['Rose, the way', 'a sunset remembers it.'],
    body: 'Rose and honey with cinnamon, vetiver and cedar.',
    product: {
      id: 3,
      name: 'Crimson Rocks',
      slug: 'crimson-rocks',
      imageUrl: '/products/amouage-crimson-rocks.webp',
    },
  },
]

const SLIDE_INTERVAL_MS = 6000

export function Hero() {
  const [index, setIndex] = useState(0)
  const slide = SLIDES[index]
  const { product } = slide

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
            <Button to="/perfumes">Explore the collection</Button>
            <Button to={`/perfumes/${product.slug}`} variant="secondary">
              Discover {product.name}
            </Button>
          </div>

          <div className="mt-7 flex items-center gap-[10px]">
            {SLIDES.map((item, slideIndex) => {
              const active = slideIndex === index
              return (
                <button
                  key={item.product.slug}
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
          <div className="grid aspect-square min-h-0 grid-rows-[minmax(0,1fr)] w-full max-w-[520px] place-items-center rounded-full border border-line bg-glow-amber">
            <ProductVisual product={product} outlined className="h-[74%] w-[62%]" />
          </div>
        </div>
      </div>
    </section>
  )
}
