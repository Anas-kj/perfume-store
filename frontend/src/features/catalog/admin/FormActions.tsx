import { Button } from '../../../components/ui/Button'

/** Form-level error plus the Cancel/Save pair at the foot of every admin form. */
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
      {error && (
        <p role="alert" className="text-[13px] text-error">
          {error}
        </p>
      )}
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
