import { Link } from 'react-router-dom'
import { useCategories } from '../catalog/api'
import { SectionHeading } from '../../components/ui/SectionHeading'

export function Collections() {
  const categories = useCategories().data ?? []

  return (
    <section id="collections" className="bg-cream px-[5%] py-section">
      <div className="mx-auto flex max-w-content flex-col gap-10">
        <SectionHeading eyebrow="SHOP BY COLLECTION" title="Find what suits you" />

        <div className="grid min-h-[280px] grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-5">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              to={`/perfumes?category=${category.slug}`}
              className="flex flex-col justify-between gap-16 rounded-card border border-line bg-white p-7 text-ink transition-colors hover:border-outline"
            >
              <span className="text-[13px] tracking-[0.1em] text-subtle">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex flex-col gap-2">
                <span className="font-display text-[34px] font-medium leading-tight">
                  {category.name}
                </span>
                <span className="text-[14px] leading-relaxed text-muted">
                  {category.description}
                </span>
                <span className="mt-2 text-[14px] font-medium text-gold-text">Shop now →</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
