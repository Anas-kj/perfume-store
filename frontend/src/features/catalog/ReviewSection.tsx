import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '../../components/ui/Button'
import { ErrorState, Loading } from '../../components/ui/Feedback'
import { Field } from '../../components/ui/Field'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { StarInput, StarRating } from '../../components/ui/StarRating'
import { DANGER_BUTTON, PANEL_CLASSES, TEXTAREA_CLASSES } from '../../components/ui/styles'
import { errorMessage } from '../../lib/api'
import { formatDate } from '../../lib/format'
import type { PerfumeDetail } from '../../types/api'
import { useAuth } from '../auth/useAuth'
import { useCreateReview, useDeleteReview, useReviews } from './api'

export function ReviewSection({ perfume }: { perfume: PerfumeDetail }) {
  const { user, isAdmin } = useAuth()
  const { pathname } = useLocation()
  const reviews = useReviews(perfume.id)
  const remove = useDeleteReview()
  const alreadyReviewed = reviews.data?.some((review) => review.userId === user?.id)

  return (
    <section id="reviews" className="flex flex-col gap-8">
      <SectionHeading eyebrow="REVIEWS" title="What customers say" />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {reviews.isPending ? (
            <Loading label="Loading reviews…" />
          ) : reviews.isError ? (
            <ErrorState error={reviews.error} onRetry={() => reviews.refetch()} />
          ) : reviews.data.length === 0 ? (
            <p className={`${PANEL_CLASSES} text-body text-muted`}>
              Nobody has reviewed {perfume.name} yet.
            </p>
          ) : (
            reviews.data.map((review) => (
              <article key={review.id} className={`${PANEL_CLASSES} flex flex-col gap-3`}>
                <StarRating rating={review.rating} />
                {review.comment && (
                  <p className="whitespace-pre-line break-words text-body">{review.comment}</p>
                )}
                <footer className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
                  {review.userName} · {formatDate(review.createdAt)}
                  {(isAdmin || review.userId === user?.id) && (
                    <button
                      type="button"
                      className={DANGER_BUTTON}
                      disabled={remove.isPending}
                      onClick={() =>
                        remove.mutate(review.id, {
                          onSuccess: () => toast.success('Review deleted'),
                          onError: (error) => toast.error(errorMessage(error)),
                        })
                      }
                    >
                      Delete review
                    </button>
                  )}
                </footer>
              </article>
            ))
          )}
        </div>

        {perfume.isActive && reviews.data && !alreadyReviewed && (
          <div className={`${PANEL_CLASSES} lg:w-[400px]`}>
            {user ? (
              <ReviewForm perfumeId={perfume.id} />
            ) : (
              <div className="flex flex-col items-start gap-4">
                <p className="text-body text-muted">Tried it? Log in to leave a review.</p>
                <Link
                  to="/login"
                  state={{ from: pathname }}
                  className="border-b border-ink pb-1 text-[14px] font-medium"
                >
                  Log in →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

const MAX_COMMENT = 1000

function ReviewForm({ perfumeId }: { perfumeId: number }) {
  const create = useCreateReview(perfumeId)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const ratingError = submitted && rating === 0 ? 'Choose a rating from 1 to 5 stars' : undefined
  const commentError =
    comment.length > MAX_COMMENT ? `Keep your review under ${MAX_COMMENT} characters` : undefined

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (rating === 0 || commentError) return
        create.mutate(
          { rating, comment },
          { onSuccess: () => toast.success('Thanks for your review') },
        )
      }}
    >
      <h3 className="font-display text-[28px] font-medium">Write a review</h3>
      <div>
        <StarInput value={rating} onChange={setRating} />
        {ratingError && (
          <p role="alert" className="text-[13px] text-error">
            {ratingError}
          </p>
        )}
      </div>
      <Field label="Comment (optional)" error={commentError}>
        {(ids) => (
          <textarea
            {...ids}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="How does it wear? How long does it last?"
            className={TEXTAREA_CLASSES}
          />
        )}
      </Field>
      {create.isError && (
        <p role="alert" className="text-[13px] text-error">
          {errorMessage(create.error)}
        </p>
      )}
      <Button type="submit" size="md" disabled={create.isPending} className="self-start">
        Post review
      </Button>
    </form>
  )
}
