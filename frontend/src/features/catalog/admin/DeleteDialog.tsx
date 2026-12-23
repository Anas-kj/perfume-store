import { toast } from 'sonner'
import type { ReactNode } from 'react'
import { ConfirmModal } from '../../../components/ui/Modal'
import { errorMessage } from '../../../lib/api'
import { useDeleteCatalogItem, type CatalogResource } from '../api'

export function DeleteDialog({
  resource,
  item,
  verb = 'Delete',
  children,
  onClose,
}: {
  resource: CatalogResource
  item: { id: number; name: string }
  verb?: string
  children: ReactNode
  onClose: () => void
}) {
  const remove = useDeleteCatalogItem(resource)

  return (
    <ConfirmModal
      title={`${verb} ${item.name}?`}
      confirmLabel={verb}
      pending={remove.isPending}
      error={remove.isError ? errorMessage(remove.error) : undefined}
      onClose={onClose}
      onConfirm={() =>
        remove.mutate(item.id, {
          onSuccess: () => {
            toast.success(`${verb}d ${item.name}`)
            onClose()
          },
        })
      }
    >
      {children}
    </ConfirmModal>
  )
}
