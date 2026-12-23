const STEP =
  'grid h-11 w-11 place-items-center text-[18px] text-ink disabled:cursor-not-allowed disabled:opacity-40'

export function QuantityStepper({
  value,
  max,
  onChange,
  label,
  disabled = false,
}: {
  value: number
  max: number
  onChange: (value: number) => void
  /** Product name, used in the button labels. */
  label: string
  disabled?: boolean
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-line-strong bg-white">
      <button
        type="button"
        className={STEP}
        aria-label={`Decrease quantity of ${label}`}
        disabled={disabled || value <= 1}
        // Stock may have dropped below what is in the cart, so step down to it in one go.
        onClick={() => onChange(Math.max(1, Math.min(value - 1, max)))}
      >
        −
      </button>
      <span aria-live="polite" className="min-w-7 text-center text-[14px] font-semibold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        className={STEP}
        aria-label={`Increase quantity of ${label}`}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  )
}
