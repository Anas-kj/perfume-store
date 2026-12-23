import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { z } from 'zod'
import { ErrorState, Loading } from '../../../components/ui/Feedback'
import { Field } from '../../../components/ui/Field'
import { Modal } from '../../../components/ui/Modal'
import { INPUT_CLASSES, TEXTAREA_CLASSES } from '../../../components/ui/styles'
import { applyApiErrors } from '../../../lib/api'
import { CONCENTRATION_LABELS } from '../../../lib/format'
import {
  CONCENTRATIONS,
  type Brand,
  type Category,
  type Perfume,
  type PerfumeDetail,
} from '../../../types/api'
import { useBrands, useCategories, usePerfume, useSaveCatalogItem } from '../api'
import { FormActions } from './FormActions'
import { emptyToNull, perfumeSchema } from './schemas'

type FormProps = { perfume?: PerfumeDetail; onClose: () => void }

/** List rows have no description, so an edit loads the full perfume first. */
export function PerfumeForm({ perfume, onClose }: { perfume?: Perfume; onClose: () => void }) {
  return (
    <Modal title={perfume ? `Edit ${perfume.name}` : 'Add perfume'} onClose={onClose}>
      {perfume ? (
        <EditPerfume slug={perfume.slug} onClose={onClose} />
      ) : (
        <WithOptions onClose={onClose} />
      )}
    </Modal>
  )
}

function EditPerfume({ slug, onClose }: { slug: string; onClose: () => void }) {
  const detail = usePerfume(slug)
  if (detail.isError) return <ErrorState error={detail.error} onRetry={() => detail.refetch()} />
  if (detail.isPending) return <Loading />
  return <WithOptions perfume={detail.data} onClose={onClose} />
}

/** The selects need their options before the form can apply its default values. */
function WithOptions(props: FormProps) {
  const brands = useBrands()
  const categories = useCategories()
  const failed = [brands, categories].find((query) => query.isError)

  if (failed) return <ErrorState error={failed.error} onRetry={() => failed.refetch()} />
  if (!brands.data || !categories.data) return <Loading />
  return <Fields {...props} brands={brands.data} categories={categories.data} />
}

const FIELDS = [
  'name',
  'brandId',
  'categoryId',
  'description',
  'price',
  'volumeMl',
  'concentration',
  'stockQty',
  'imageUrl',
] as const

function Fields({
  perfume,
  brands,
  categories,
  onClose,
}: FormProps & { brands: Brand[]; categories: Category[] }) {
  const save = useSaveCatalogItem('perfumes', perfume?.id)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<z.input<typeof perfumeSchema>, unknown, z.output<typeof perfumeSchema>>({
    resolver: zodResolver(perfumeSchema),
    defaultValues: {
      name: perfume?.name ?? '',
      brandId: perfume?.brandId ?? '',
      categoryId: perfume?.categoryId ?? '',
      description: perfume?.description ?? '',
      price: perfume?.price ?? '',
      volumeMl: perfume?.volumeMl ?? '',
      concentration: perfume?.concentration ?? 'EauDeParfum',
      stockQty: perfume?.stockQty ?? '0',
      imageUrl: perfume?.imageUrl ?? '',
      isActive: perfume?.isActive ?? true,
    },
  })

  return (
    <form
      noValidate
      className="grid grid-cols-1 gap-5 sm:grid-cols-2"
      onSubmit={handleSubmit((values) =>
        save.mutate(emptyToNull(values), {
          onSuccess: () => {
            toast.success(`Saved ${values.name}`)
            onClose()
          },
          onError: (error) => applyApiErrors(error, setError, FIELDS),
        }),
      )}
    >
      <Field label="Name" error={errors.name?.message} className="sm:col-span-2">
        {(ids) => <input className={INPUT_CLASSES} {...ids} {...register('name')} />}
      </Field>
      <Field label="Brand" error={errors.brandId?.message}>
        {(ids) => (
          <select className={INPUT_CLASSES} {...ids} {...register('brandId')}>
            <option value="">Choose a brand</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Collection" error={errors.categoryId?.message}>
        {(ids) => (
          <select className={INPUT_CLASSES} {...ids} {...register('categoryId')}>
            <option value="">Choose a collection</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Price (RM)" error={errors.price?.message}>
        {(ids) => (
          <input
            type="number"
            step="0.01"
            min="0"
            className={INPUT_CLASSES}
            {...ids}
            {...register('price')}
          />
        )}
      </Field>
      <Field label="Stock" error={errors.stockQty?.message}>
        {(ids) => (
          <input type="number" min="0" className={INPUT_CLASSES} {...ids} {...register('stockQty')} />
        )}
      </Field>
      <Field label="Size (ml)" error={errors.volumeMl?.message}>
        {(ids) => (
          <input type="number" min="1" className={INPUT_CLASSES} {...ids} {...register('volumeMl')} />
        )}
      </Field>
      <Field label="Concentration" error={errors.concentration?.message}>
        {(ids) => (
          <select className={INPUT_CLASSES} {...ids} {...register('concentration')}>
            {CONCENTRATIONS.map((concentration) => (
              <option key={concentration} value={concentration}>
                {CONCENTRATION_LABELS[concentration]}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field
        label="Image link (optional)"
        hint="A web address, or /products/… for a photo in the site’s public folder"
        error={errors.imageUrl?.message}
        className="sm:col-span-2"
      >
        {(ids) => <input className={INPUT_CLASSES} {...ids} {...register('imageUrl')} />}
      </Field>
      <Field label="Description" error={errors.description?.message} className="sm:col-span-2">
        {(ids) => <textarea className={TEXTAREA_CLASSES} {...ids} {...register('description')} />}
      </Field>
      <label className="flex min-h-[44px] items-center gap-[10px] text-[14px] sm:col-span-2">
        <input type="checkbox" className="h-[18px] w-[18px] accent-ink" {...register('isActive')} />
        On sale in the store
      </label>
      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormActions error={errors.root?.message} saving={save.isPending} onCancel={onClose} />
      </div>
    </form>
  )
}
