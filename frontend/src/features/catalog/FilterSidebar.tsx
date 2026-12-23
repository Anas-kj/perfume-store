import { DebouncedInput } from '../../components/ui/DebouncedInput'
import { Field } from '../../components/ui/Field'
import { COMPACT_INPUT_CLASSES, PANEL_CLASSES, TEXT_BUTTON } from '../../components/ui/styles'
import { CONCENTRATION_LABELS } from '../../lib/format'
import { CONCENTRATIONS, type Brand, type Category } from '../../types/api'

type FilterSidebarProps = {
  params: URLSearchParams
  setParam: (key: string, value: string, replace?: boolean) => void
  brands: Brand[]
  categories: Category[]
  /** Omitted while no filter is active. */
  onClear?: () => void
}

export function FilterSidebar({
  params,
  setParam,
  brands,
  categories,
  onClear,
}: FilterSidebarProps) {
  const text = (key: string) => ({
    value: params.get(key) ?? '',
    onCommit: (value: string) => setParam(key, value.trim(), true),
    className: COMPACT_INPUT_CLASSES,
  })
  const choice = (key: string) => ({
    value: params.get(key) ?? '',
    onChange: (event: { target: { value: string } }) => setParam(key, event.target.value),
    className: COMPACT_INPUT_CLASSES,
  })

  return (
    <form
      aria-label="Filter perfumes"
      onSubmit={(event) => event.preventDefault()}
      className={`${PANEL_CLASSES} flex flex-col gap-5 md:p-5`}
    >
      <Field label="Search">
        {(ids) => (
          <DebouncedInput {...ids} {...text('q')} type="search" placeholder="Name, brand or type" />
        )}
      </Field>

      <Field label="Collection">
        {(ids) => (
          <select {...ids} {...choice('category')}>
            <option value="">All collections</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Brand">
        {(ids) => (
          <select {...ids} {...choice('brand')}>
            <option value="">All brands</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.slug}>
                {brand.name}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Concentration">
        {(ids) => (
          <select {...ids} {...choice('concentration')}>
            <option value="">Any strength</option>
            {CONCENTRATIONS.map((concentration) => (
              <option key={concentration} value={concentration}>
                {CONCENTRATION_LABELS[concentration]}
              </option>
            ))}
          </select>
        )}
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Min price (RM)">
          {(ids) => <DebouncedInput {...ids} {...text('min')} type="number" min={0} placeholder="0" />}
        </Field>
        <Field label="Max price (RM)">
          {(ids) => <DebouncedInput {...ids} {...text('max')} type="number" min={0} placeholder="Any" />}
        </Field>
      </div>

      {onClear && (
        <button type="button" onClick={onClear} className={`${TEXT_BUTTON} self-start`}>
          Clear filters
        </button>
      )}
    </form>
  )
}

export function SortSelect({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label className="flex items-center gap-3 whitespace-nowrap text-[14px] text-muted">
      Sort by
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={COMPACT_INPUT_CLASSES}
      >
        <option value="">Newest</option>
        <option value="rating">Top rated</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
        <option value="name">Name</option>
      </select>
    </label>
  )
}
