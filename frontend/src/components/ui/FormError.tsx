export function FormError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null

  return (
    <p id={id} role="alert" className="text-[13px] text-error">
      {message}
    </p>
  )
}
