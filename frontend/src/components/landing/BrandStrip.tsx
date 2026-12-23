import { brands } from '../../data/brands'
import { Eyebrow } from '../ui/SectionHeading'

export function BrandStrip() {
  return (
    <section id="brands" className="border-b border-line bg-white px-[5%] py-strip">
      <div className="mx-auto flex max-w-content flex-col gap-7">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <Eyebrow>OUR BRANDS</Eyebrow>
          <a href="#brands" className="text-[14px] font-medium text-gold-text hover:underline">
            View all brands →
          </a>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4">
          {brands.map((brand) => (
            <a
              key={brand.name}
              href={brand.href}
              aria-label={brand.name}
              className="flex h-24 items-center justify-center overflow-hidden rounded-brand border border-line bg-ivory p-[18px]"
            >
              {brand.logoSrc ? (
                <img
                  src={brand.logoSrc}
                  alt={brand.name}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="text-[12px] text-subtle">Brand logo</span>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
