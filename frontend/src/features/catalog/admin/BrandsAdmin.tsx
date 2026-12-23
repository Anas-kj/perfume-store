import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { z } from 'zod'
import { Button } from '../../../components/ui/Button'
import { DataTable } from '../../../components/ui/DataTable'
import { EmptyState, ErrorState, Loading, PageHeading } from '../../../components/ui/Feedback'
import { Field } from '../../../components/ui/Field'
import { Modal } from '../../../components/ui/Modal'
import {
  DANGER_BUTTON,
  INPUT_CLASSES,
  TEXTAREA_CLASSES,
  TEXT_BUTTON,
} from '../../../components/ui/styles'
import { applyApiErrors } from '../../../lib/api'
import type { Brand } from '../../../types/api'
import { useBrands, useSaveCatalogItem } from '../api'
import { DeleteDialog } from './DeleteDialog'
import { FormActions } from './FormActions'
import { brandSchema, emptyToNull } from './schemas'

export default function BrandsAdmin() {
  const brands = useBrands()
  const [editing, setEditing] = useState<Brand | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Brand | null>(null)

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <PageHeading eyebrow="CATALOGUE" title="Brands" />
        <Button size="md" onClick={() => setEditing('new')}>
          Add brand
        </Button>
      </div>

      {brands.isPending ? (
        <Loading />
      ) : brands.isError ? (
        <ErrorState error={brands.error} onRetry={() => brands.refetch()} />
      ) : brands.data.length === 0 ? (
        <EmptyState title="No brands yet">Add one so you can start listing perfumes.</EmptyState>
      ) : (
        <DataTable caption="Brands" columns={['Brand', 'Country', 'Perfumes', 'Actions']}>
          {brands.data.map((brand) => (
            <tr key={brand.id}>
              <td className="font-semibold">{brand.name}</td>
              <td className="text-muted">{brand.country ?? '—'}</td>
              <td>{brand.perfumeCount}</td>
              <td>
                <div className="flex justify-end gap-5">
                  <button
                    type="button"
                    className={TEXT_BUTTON}
                    aria-label={`Edit ${brand.name}`}
                    onClick={() => setEditing(brand)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={DANGER_BUTTON}
                    aria-label={`Delete ${brand.name}`}
                    onClick={() => setDeleting(brand)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}

      {editing && (
        <BrandForm
          brand={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <DeleteDialog resource="brands" item={deleting} onClose={() => setDeleting(null)}>
          This cannot be undone. A brand can only be deleted once no perfumes use it.
        </DeleteDialog>
      )}
    </div>
  )
}

type FormValues = z.infer<typeof brandSchema>

function BrandForm({ brand, onClose }: { brand?: Brand; onClose: () => void }) {
  const save = useSaveCatalogItem('brands', brand?.id)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      name: brand?.name ?? '',
      country: brand?.country ?? '',
      logoUrl: brand?.logoUrl ?? '',
      description: brand?.description ?? '',
    },
  })

  const onSubmit = (values: FormValues) =>
    save.mutate(emptyToNull(values), {
      onSuccess: () => {
        toast.success(`Saved ${values.name}`)
        onClose()
      },
      onError: (error) => applyApiErrors(error, setError, ['name', 'country', 'logoUrl', 'description']),
    })

  return (
    <Modal title={brand ? `Edit ${brand.name}` : 'Add brand'} onClose={onClose}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <Field label="Name" error={errors.name?.message}>
          {(ids) => <input className={INPUT_CLASSES} {...ids} {...register('name')} />}
        </Field>
        <Field label="Country" error={errors.country?.message}>
          {(ids) => <input className={INPUT_CLASSES} {...ids} {...register('country')} />}
        </Field>
        <Field label="Logo link (optional)" error={errors.logoUrl?.message}>
          {(ids) => <input className={INPUT_CLASSES} placeholder="https://" {...ids} {...register('logoUrl')} />}
        </Field>
        <Field label="Description" error={errors.description?.message}>
          {(ids) => <textarea className={TEXTAREA_CLASSES} {...ids} {...register('description')} />}
        </Field>
        <FormActions error={errors.root?.message} saving={save.isPending} onCancel={onClose} />
      </form>
    </Modal>
  )
}
