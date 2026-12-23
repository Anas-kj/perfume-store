import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Button } from './Button'
import { CloseIcon } from './icons'

type ModalProps = {
  title: string
  onClose: () => void
  children: ReactNode
  /** `drawer` slides in against the right edge instead of centring. */
  variant?: 'dialog' | 'drawer'
}

/** Mount to open, unmount to close. The native dialog traps focus and handles Escape. */
export function Modal({ title, onClose, children, variant = 'dialog' }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className={cn(
        'bg-white text-ink backdrop:bg-ink/40',
        variant === 'drawer'
          ? 'ml-auto h-dvh max-h-none w-full max-w-[420px]'
          : 'm-auto max-h-[92dvh] w-[calc(100%-32px)] max-w-[640px] rounded-panel',
      )}
    >
      <div className={cn('flex flex-col gap-6 p-6 md:p-8', variant === 'drawer' && 'min-h-full')}>
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="font-display text-[32px] font-medium leading-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink hover:bg-cream"
          >
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function ConfirmModal({
  title,
  children,
  confirmLabel,
  pending,
  error,
  onConfirm,
  onClose,
}: {
  title: string
  children: ReactNode
  confirmLabel: string
  pending: boolean
  error?: string
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="text-body text-muted">{children}</div>
      {error && (
        <p role="alert" className="text-[14px] text-error">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" size="md" onClick={onClose}>
          Cancel
        </Button>
        <Button size="md" onClick={onConfirm} disabled={pending}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
