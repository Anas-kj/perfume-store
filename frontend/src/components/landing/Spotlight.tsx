import { ProductVisual } from '../ui/ProductVisual'
import { Button } from '../ui/Button'
import { Eyebrow } from '../ui/SectionHeading'
import { productById } from '../../data/products'

const NOTES = [
  { label: 'TOP', value: 'Plum, saffron' },
  { label: 'HEART', value: 'Rose, incense' },
  { label: 'BASE', value: 'Oud, vanilla, amber' },
]

const FEATURED = productById('velvet-oud')

export function Spotlight() {
  return (
    <section id="spotlight" className="px-[5%] py-section">
      <div className="mx-auto flex max-w-content flex-wrap items-center gap-12 rounded-panel border border-line bg-white p-8 md:p-panel">
        <div className="grid aspect-square min-w-0 flex-1 basis-[320px] place-items-center rounded-tile bg-glow-violet">
          <ProductVisual product={FEATURED} outlined className="max-h-[72%] w-[54%]" />
        </div>

        <div className="flex min-w-0 flex-1 basis-[420px] flex-col gap-5">
          <Eyebrow>FRAGRANCE SPOTLIGHT</Eyebrow>
          <h2 className="font-display text-h2-sm font-medium leading-none md:text-[56px]">
            Velvet Oud
          </h2>
          <p className="font-display text-[24px] italic text-gold-text">
            Command the room. Own the night.
          </p>
          <p className="max-w-[520px] text-[16px] leading-[1.7] text-muted">
            A deep, smoky oud softened with plum and vanilla — made for evenings out, slow
            dinners and the moments people remember.
          </p>

          <dl className="mt-1 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
            {NOTES.map((note) => (
              <div
                key={note.label}
                className="flex flex-col gap-[6px] rounded-field border border-line bg-ivory p-4"
              >
                <dt className="text-[11px] tracking-column text-subtle">{note.label}</dt>
                <dd className="text-[15px]">{note.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-2 flex flex-wrap items-center gap-[14px]">
            <span className="mr-[10px] text-[26px] font-semibold">RM 229</span>
            <Button aria-label="Add Velvet Oud to cart">Add to cart</Button>
            <Button href="#spotlight" variant="secondary">
              View details
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
