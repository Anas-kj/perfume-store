import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState, PageHeading } from '../../components/ui/Feedback'
import { Pagination } from '../../components/ui/Pagination'
import { cn } from '../../lib/cn'
import { plural } from '../../lib/format'
import { useBrands, useCategories, usePerfumes } from './api'
import { FilterSidebar, SortSelect } from './FilterSidebar'
import { ProductCard, ProductCardSkeleton } from './ProductCard'

const GRID = 'grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-6'

/** Every filter lives in the URL, so a view can be shared and Back undoes the last change. */
export default function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const brands = useBrands()
  const categories = useCategories()

  const brand = brands.data?.find((item) => item.slug === params.get('brand'))
  const category = categories.data?.find((item) => item.slug === params.get('category'))
  const page = Math.max(1, Number(params.get('page')) || 1)
  const query = params.get('q') ?? ''

  // Slugs in the URL have to be matched to ids before the first request.
  const ready =
    (!params.has('brand') || !brands.isPending) && (!params.has('category') || !categories.isPending)

  const perfumes = usePerfumes(
    {
      q: query || undefined,
      brandId: brand?.id,
      categoryId: category?.id,
      minPrice: numeric(params.get('min')),
      maxPrice: numeric(params.get('max')),
      concentration: params.get('concentration') ?? undefined,
      sort: params.get('sort') ?? undefined,
      page,
      pageSize: 12,
    },
    ready,
  )

  const setParam = (key: string, value: string, replace = false) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next, { replace })
  }

  const hasFilters = [...params.keys()].some((key) => key !== 'sort' && key !== 'page')
  const clear = () => setParams({})
  const title = category?.name ?? brand?.name ?? 'All perfumes'

  return (
    <div className="px-[5%] py-10 md:py-14">
      <div className="mx-auto flex max-w-content flex-col gap-10">
        <PageHeading eyebrow="THE COLLECTION" title={title}>
          {category?.description ??
            brand?.description ??
            'Browse by house, collection, strength and price.'}
        </PageHeading>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <div className="lg:w-[260px] lg:shrink-0">
            <Button
              variant="secondary"
              size="md"
              className="w-full lg:hidden"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              {filtersOpen ? 'Hide filters' : 'Show filters'}
            </Button>
            <div className={cn('mt-4 lg:mt-0 lg:block', !filtersOpen && 'hidden')}>
              <FilterSidebar
                params={params}
                setParam={setParam}
                brands={brands.data ?? []}
                categories={categories.data ?? []}
                onClear={hasFilters ? clear : undefined}
              />
            </div>
          </div>

          <section aria-label="Results" className="flex min-w-0 flex-1 flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p role="status" className="text-[14px] text-muted">
                {perfumes.data
                  ? `${plural(perfumes.data.totalCount, 'perfume')}${query ? ` for “${query}”` : ''}`
                  : 'Loading perfumes…'}
              </p>
              <SortSelect
                value={params.get('sort') ?? ''}
                onChange={(value) => setParam('sort', value)}
              />
            </div>

            {perfumes.isError ? (
              <ErrorState error={perfumes.error} onRetry={() => perfumes.refetch()} />
            ) : !perfumes.data ? (
              <div className={GRID}>
                {Array.from({ length: 6 }, (_, index) => (
                  <ProductCardSkeleton key={index} />
                ))}
              </div>
            ) : perfumes.data.items.length === 0 ? (
              <EmptyState
                title="No perfumes match"
                action={
                  <Button size="md" onClick={clear}>
                    Clear filters
                  </Button>
                }
              >
                Try a wider price range or fewer filters.
              </EmptyState>
            ) : (
              <>
                <div
                  className={cn(GRID, 'transition-opacity', perfumes.isPlaceholderData && 'opacity-60')}
                >
                  {perfumes.data.items.map((perfume) => (
                    <ProductCard key={perfume.id} perfume={perfume} />
                  ))}
                </div>
                <Pagination
                  page={page}
                  totalPages={perfumes.data.totalPages}
                  onChange={(next) => {
                    setParam('page', next > 1 ? String(next) : '')
                    window.scrollTo({ top: 0 })
                  }}
                />
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

/** Ignores hand-edited junk such as ?min=abc, which the API would reject. */
const numeric = (value: string | null) =>
  value && Number.isFinite(Number(value)) ? value : undefined
