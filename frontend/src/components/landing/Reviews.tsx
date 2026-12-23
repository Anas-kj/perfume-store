import { reviews } from '../../data/reviews'
import { SectionHeading } from '../ui/SectionHeading'
import { StarIcon } from '../ui/icons'

export function Reviews() {
  return (
    <section className="bg-cream px-[5%] py-section" aria-label="Customer reviews">
      <div className="mx-auto flex max-w-content flex-col gap-10">
        <SectionHeading eyebrow="CUSTOMERS SAY" title="Reviews from verified buyers" />

        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {reviews.map((review, index) => (
            <figure
              key={`${review.product}-${index}`}
              className="flex flex-col gap-4 rounded-card border border-line bg-white p-7"
            >
              <span
                role="img"
                aria-label={`${review.rating} out of 5 stars`}
                className="flex gap-[3px] text-gold-text"
              >
                {Array.from({ length: review.rating }, (_, star) => (
                  <StarIcon key={star} />
                ))}
              </span>
              <blockquote className="text-body text-ink">{review.text}</blockquote>
              <figcaption className="text-[13px] text-muted">
                {review.name} · Verified buyer · {review.product}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
