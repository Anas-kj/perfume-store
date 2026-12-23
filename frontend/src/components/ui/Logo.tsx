import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'

/** Wordmark. Links to the landing page unless `asText` is set. */
export function Logo({ className, asText = false }: { className?: string; asText?: boolean }) {
  const mark = (
    <>
      <span className="font-display text-[30px] font-semibold leading-none tracking-logo">
        SAFFRA
      </span>
      <span className="text-[11px] tracking-maison text-gold-text">MAISON</span>
    </>
  )

  if (asText) {
    return <span className={cn('flex items-baseline gap-2 text-ink', className)}>{mark}</span>
  }

  return (
    <Link
      to="/"
      aria-label="Maison Saffra — home"
      className={cn('flex items-baseline gap-2 text-ink', className)}
    >
      {mark}
    </Link>
  )
}
