import { Link } from 'react-router-dom'

export function Logo() {
  return (
    <Link to="/" aria-label="Maison Saffra — home" className="flex items-baseline gap-2 text-ink">
      <span className="font-display text-[30px] font-semibold leading-none tracking-logo">
        SAFFRA
      </span>
      <span className="text-[11px] tracking-maison text-gold-text">MAISON</span>
    </Link>
  )
}
