import { Button } from '../../../components/ui/Button'
import { FormError } from '../../../components/ui/FormError'

export function FormActions({
  error,
  saving,
  onCancel,
}: {
  error?: string
  saving: boolean
  onCancel: () => void
}) {
  return (
    <>
      <FormError message={error} />
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" size="md" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="md" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </>
  )
}
