import { Link } from 'react-router-dom'
import { usePerfumes } from '../catalog/api'
import { ProductCard, ProductCardSkeleton } from '../catalog/ProductCard'
import { ErrorState } from '../../components/ui/Feedback'
import { SectionHeading } from '../../components/ui/SectionHeading'

const COUNT = 4

export function BestSellers() {
  const perfumes = usePerfumes({ sort: 'rating', pageSize: COUNT })

  return (
    <section id="bestsellers" className="bg-ivory px-[5%] py-section">
      <div className="mx-auto flex max-w-content flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="TOP RATED" title="Loved by our customers" />
          <Link to="/perfumes" className="border-b border-ink pb-1 text-[14px] font-medium text-ink">
            Discover all products →
          </Link>
        </div>

        {perfumes.isError ? (
          <ErrorState error={perfumes.error} onRetry={() => perfumes.refetch()} />
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
            {perfumes.data
              ? perfumes.data.items.map((perfume) => (
                  <ProductCard key={perfume.id} perfume={perfume} />
                ))
              : Array.from({ length: COUNT }, (_, index) => <ProductCardSkeleton key={index} />)}
          </div>
        )}
      </div>
    </section>
  )
}
