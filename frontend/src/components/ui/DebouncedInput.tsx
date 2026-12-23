import { useEffect, useState, type InputHTMLAttributes } from 'react'

type DebouncedInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: string
  onCommit: (value: string) => void
}

/** Reports a value 300 ms after typing stops, so each keystroke does not send a request. */
export function DebouncedInput({ value, onCommit, ...props }: DebouncedInputProps) {
  const [draft, setDraft] = useState(value)
  const [committed, setCommitted] = useState(value)

  // Follow changes made elsewhere ("Clear filters", Back), but not the echo of our own commit.
  if (value !== committed) {
    setCommitted(value)
    setDraft(value)
  }

  useEffect(() => {
    if (draft === committed) return
    const timer = window.setTimeout(() => {
      setCommitted(draft)
      onCommit(draft)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [draft, committed, onCommit])

  return <input {...props} value={draft} onChange={(event) => setDraft(event.target.value)} />
}
