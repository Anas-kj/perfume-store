import { cn } from '../../lib/cn'

type BottleIllustrationProps = {
  /** Bottle body fill. */
  color: string
  /** Second label line, e.g. the product name. Also makes the SVG non-decorative. */
  label?: string
  /** Adds a gold outline around the body. */
  outlined?: boolean
  className?: string
}

/**
 * Stand-in for product photography. Swap for an `<img>` once real shots exist.
 */
export function BottleIllustration({
  color,
  label,
  outlined = false,
  className,
}: BottleIllustrationProps) {
  const labelled = Boolean(label)

  return (
    <svg
      viewBox="0 0 200 260"
      className={cn('h-auto', className)}
      {...(labelled
        ? { role: 'img', 'aria-label': `${label} perfume bottle` }
        : { 'aria-hidden': 'true', focusable: 'false' })}
    >
      <rect x="78" y="8" width="44" height="34" rx="4" className="fill-bottle-cap" />
      <rect x="70" y="40" width="60" height="8" rx="2" className="fill-bottle-collar" />
      <rect x="30" y="56" width="140" height="194" rx="22" fill={color} />
      {outlined && (
        <rect
          x="30"
          y="56"
          width="140"
          height="194"
          rx="22"
          fill="none"
          strokeWidth="2"
          className="stroke-gold"
        />
      )}
      <rect x="44" y="70" width="16" height="166" rx="8" opacity="0.3" className="fill-white" />
      <rect x="62" y="130" width="76" height="56" rx="4" className="fill-ivory" />
      <text
        x="100"
        y={labelled ? 158 : 164}
        textAnchor="middle"
        fontFamily='"Cormorant Garamond", Georgia, serif'
        fontSize="15"
        letterSpacing="3"
        className="fill-ink"
      >
        SAFFRA
      </text>
      {label && (
        <text
          x="100"
          y="176"
          textAnchor="middle"
          fontFamily="Inter, system-ui, sans-serif"
          fontSize="7"
          letterSpacing="2"
          className="fill-gold-text"
        >
          {label.toUpperCase()}
        </text>
      )}
    </svg>
  )
}
