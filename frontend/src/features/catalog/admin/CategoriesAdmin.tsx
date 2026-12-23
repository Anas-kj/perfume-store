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
import type { Category } from '../../../types/api'
import { useCategories, useSaveCatalogItem } from '../api'
import { DeleteDialog } from './DeleteDialog'
import { FormActions } from './FormActions'
import { categorySchema, emptyToNull } from './schemas'

export default function CategoriesAdmin() {
  const categories = useCategories()
  const [editing, setEditing] = useState<Category | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Category | null>(null)

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <PageHeading eyebrow="CATALOGUE" title="Categories" />
        <Button size="md" onClick={() => setEditing('new')}>
          Add category
        </Button>
      </div>

      {categories.isPending ? (
        <Loading />
      ) : categories.isError ? (
        <ErrorState error={categories.error} onRetry={() => categories.refetch()} />
      ) : categories.data.length === 0 ? (
        <EmptyState title="No categories yet">Add one so you can start listing perfumes.</EmptyState>
      ) : (
        <DataTable caption="Categories" columns={['Collection', 'Description', 'Perfumes', 'Actions']}>
          {categories.data.map((category) => (
            <tr key={category.id}>
              <td className="font-semibold">{category.name}</td>
              <td className="max-w-[420px] text-muted">{category.description ?? '—'}</td>
              <td>{category.perfumeCount}</td>
              <td>
                <div className="flex justify-end gap-5">
                  <button
                    type="button"
                    className={TEXT_BUTTON}
                    aria-label={`Edit ${category.name}`}
                    onClick={() => setEditing(category)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={DANGER_BUTTON}
                    aria-label={`Delete ${category.name}`}
                    onClick={() => setDeleting(category)}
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
        <CategoryForm
          category={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <DeleteDialog resource="categories" item={deleting} onClose={() => setDeleting(null)}>
          This cannot be undone. A category can only be deleted once no perfumes use it.
        </DeleteDialog>
      )}
    </div>
  )
}

type FormValues = z.infer<typeof categorySchema>

function CategoryForm({ category, onClose }: { category?: Category; onClose: () => void }) {
  const save = useSaveCatalogItem('categories', category?.id)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? '',
      description: category?.description ?? '',
    },
  })

  const onSubmit = (values: FormValues) =>
    save.mutate(emptyToNull(values), {
      onSuccess: () => {
        toast.success(`Saved ${values.name}`)
        onClose()
      },
      onError: (error) => applyApiErrors(error, setError, ['name', 'description']),
    })

  return (
    <Modal title={category ? `Edit ${category.name}` : 'Add category'} onClose={onClose}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <Field label="Name" error={errors.name?.message}>
          {(ids) => <input className={INPUT_CLASSES} {...ids} {...register('name')} />}
        </Field>
        <Field label="Description" error={errors.description?.message}>
          {(ids) => <textarea className={TEXTAREA_CLASSES} {...ids} {...register('description')} />}
        </Field>
        <FormActions error={errors.root?.message} saving={save.isPending} onCancel={onClose} />
      </form>
    </Modal>
  )
}
