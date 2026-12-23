import { cn } from '../../lib/cn'
import { StarIcon } from './icons'

export function StarRating({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span role="img" aria-label={`${Number(rating.toFixed(1))} out of 5 stars`} className="flex gap-[3px]">
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          size={size}
          className={star <= Math.round(rating) ? 'text-gold-text' : 'text-line-strong'}
        />
      ))}
    </span>
  )
}

/** Radio group drawn as stars, so it works with the keyboard for free. */
export function StarInput({
  value,
  onChange,
}: {
  value: number
  onChange: (rating: number) => void
}) {
  return (
    <fieldset>
      <legend className="mb-1 text-[13px] font-medium">Your rating</legend>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <label
            key={star}
            className="grid h-11 w-10 cursor-pointer place-items-center rounded-field has-focus-visible:outline-2 has-focus-visible:outline-gold"
          >
            <input
              type="radio"
              name="rating"
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              className="sr-only"
              aria-label={`${star} star${star === 1 ? '' : 's'}`}
            />
            <StarIcon size={26} className={cn(star <= value ? 'text-gold-text' : 'text-line-strong')} />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
