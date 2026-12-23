import { products } from '../../data/products'
import { ProductCard } from './ProductCard'
import { SectionHeading } from '../ui/SectionHeading'

export function BestSellers() {
  return (
    <section id="bestsellers" className="bg-ivory px-[5%] py-section">
      <div className="mx-auto flex max-w-content flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="BEST SELLERS" title="Loved by our customers" />
          <a
            href="#collections"
            className="border-b border-ink pb-1 text-[14px] font-medium text-ink"
          >
            Discover all products →
          </a>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
