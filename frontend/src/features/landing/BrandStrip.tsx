import { Link } from 'react-router-dom'
import { useBrands } from '../catalog/api'
import { Eyebrow } from '../../components/ui/SectionHeading'

export function BrandStrip() {
  const brands = useBrands().data ?? []

  return (
    <section id="brands" className="border-b border-line bg-white px-[5%] py-strip">
      <div className="mx-auto flex max-w-content flex-col gap-7">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <Eyebrow>OUR BRANDS</Eyebrow>
          <Link to="/perfumes" className="text-[14px] font-medium text-gold-text hover:underline">
            Shop all brands →
          </Link>
        </div>

        <div className="grid min-h-24 grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              to={`/perfumes?brand=${brand.slug}`}
              className="flex h-24 items-center justify-center overflow-hidden rounded-brand border border-line bg-ivory p-[18px] text-center transition-colors hover:border-outline"
            >
              {brand.logoUrl ? (
                <img
                  src={brand.logoUrl}
                  alt={brand.name}
                  loading="lazy"
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              ) : (
                <span className="font-display text-[22px] font-semibold leading-tight">
                  {brand.name}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
