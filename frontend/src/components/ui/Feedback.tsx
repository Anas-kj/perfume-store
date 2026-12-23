import type { ReactNode } from 'react'
import { errorMessage } from '../../lib/api'
import { Button } from './Button'
import { Eyebrow } from './SectionHeading'

export function PageHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-3">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="font-display text-h2-sm font-medium md:text-h2">{title}</h1>
      {children && <p className="max-w-[620px] text-body text-muted">{children}</p>}
    </header>
  )
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-white px-6 py-14 text-center">
      <h2 className="font-display text-[30px] font-medium">{title}</h2>
      {children && <p className="max-w-intro text-body text-muted">{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 rounded-card border border-line bg-white px-6 py-14 text-center"
    >
      <p className="text-body text-error">{errorMessage(error)}</p>
      <Button size="md" variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <p role="status" className="animate-pulse py-14 text-center text-body text-muted">
      {label}
    </p>
  )
}
