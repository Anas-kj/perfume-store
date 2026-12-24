import { Link } from 'react-router-dom'
import { useTopReviews } from '../catalog/api'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { StarRating } from '../../components/ui/StarRating'

export function Reviews() {
  const reviews = useTopReviews()
  if (reviews.length === 0) return null

  return (
    <section className="bg-cream px-[5%] py-section" aria-label="Customer reviews">
      <div className="mx-auto flex max-w-content flex-col gap-10">
        <SectionHeading eyebrow="CUSTOMERS SAY" title="Reviews from our customers" />

        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {reviews.map(({ review, perfume }) => (
            <figure
              key={review.id}
              className="flex flex-col gap-4 rounded-card border border-line bg-white p-7"
            >
              <StarRating rating={review.rating} />
              <blockquote className="flex-1 break-words text-body text-ink">{review.comment}</blockquote>
              <figcaption className="text-[13px] text-muted">
                {review.userName} ·{' '}
                <Link to={`/perfumes/${perfume.slug}`} className="hover:text-gold-text">
                  {perfume.name}
                </Link>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
