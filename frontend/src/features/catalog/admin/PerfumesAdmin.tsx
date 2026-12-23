import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { DataTable } from '../../../components/ui/DataTable'
import { DebouncedInput } from '../../../components/ui/DebouncedInput'
import { EmptyState, ErrorState, Loading, PageHeading } from '../../../components/ui/Feedback'
import { Pagination } from '../../../components/ui/Pagination'
import { ProductThumb } from '../../../components/ui/ProductVisual'
import {
  COMPACT_INPUT_CLASSES,
  DANGER_BUTTON,
  TEXT_BUTTON,
} from '../../../components/ui/styles'
import { cn } from '../../../lib/cn'
import { money } from '../../../lib/format'
import type { Perfume } from '../../../types/api'
import { usePerfumes } from '../api'
import { DeleteDialog } from './DeleteDialog'
import { PerfumeForm } from './PerfumeForm'

export default function PerfumesAdmin() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<Perfume | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Perfume | null>(null)
  const perfumes = usePerfumes({
    q: search || undefined,
    page,
    pageSize: 12,
    includeInactive: true,
  })

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <PageHeading eyebrow="CATALOGUE" title="Perfumes" />
        <div className="flex flex-wrap items-center gap-3">
          <DebouncedInput
            type="search"
            aria-label="Search perfumes"
            placeholder="Name, brand or collection"
            className={`${COMPACT_INPUT_CLASSES} sm:w-[240px]`}
            value={search}
            onCommit={(value) => {
              setSearch(value.trim())
              setPage(1)
            }}
          />
          <Button size="md" onClick={() => setEditing('new')}>
            Add perfume
          </Button>
        </div>
      </div>

      {perfumes.isPending ? (
        <Loading />
      ) : perfumes.isError ? (
        <ErrorState error={perfumes.error} onRetry={() => perfumes.refetch()} />
      ) : perfumes.data.items.length === 0 ? (
        <EmptyState title="No perfumes found">Try another search, or add a new perfume.</EmptyState>
      ) : (
        <>
          <DataTable
            caption="Perfumes"
            columns={['Perfume', 'Collection', 'Price', 'Stock', 'Visibility', 'Actions']}
          >
            {perfumes.data.items.map((perfume) => (
              <tr key={perfume.id}>
                <td>
                  <span className="flex items-center gap-4">
                    <ProductThumb product={perfume} className="h-14 w-14" />
                    <span>
                      <Link
                        to={`/perfumes/${perfume.slug}`}
                        className="font-semibold hover:text-gold-text"
                      >
                        {perfume.name}
                      </Link>
                      <span className="block text-[13px] text-muted">{perfume.brandName}</span>
                    </span>
                  </span>
                </td>
                <td className="text-muted">{perfume.categoryName}</td>
                <td className="whitespace-nowrap">{money(perfume.price)}</td>
                <td className={cn(perfume.stockQty < 10 && 'font-semibold text-error')}>
                  {perfume.stockQty}
                </td>
                <td className="text-muted">{perfume.isActive ? 'On sale' : 'Hidden'}</td>
                <td>
                  <div className="flex justify-end gap-5">
                    <button
                      type="button"
                      className={TEXT_BUTTON}
                      aria-label={`Edit ${perfume.name}`}
                      onClick={() => setEditing(perfume)}
                    >
                      Edit
                    </button>
                    {perfume.isActive && (
                      <button
                        type="button"
                        className={DANGER_BUTTON}
                        aria-label={`Remove ${perfume.name}`}
                        onClick={() => setDeleting(perfume)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </DataTable>
          <Pagination page={page} totalPages={perfumes.data.totalPages} onChange={setPage} />
        </>
      )}

      {editing && (
        <PerfumeForm
          perfume={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <DeleteDialog
          resource="perfumes"
          item={deleting}
          verb="Remove"
          onClose={() => setDeleting(null)}
        >
          It disappears from the store and from every cart. Past orders keep it, and you can put it
          back on sale from Edit.
        </DeleteDialog>
      )}
    </div>
  )
}
