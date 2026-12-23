import { Button } from '../components/ui/Button'
import { Eyebrow } from '../components/ui/SectionHeading'

function MessagePage({ code, title, body }: { code: string; title: string; body: string }) {
  return (
    <section className="flex flex-col items-center gap-5 px-[5%] py-section text-center">
      <Eyebrow>{code}</Eyebrow>
      <h1 className="font-display text-h2-sm font-medium md:text-h2">{title}</h1>
      <p className="max-w-copy text-body text-muted">{body}</p>
      <Button to="/" className="mt-3">
        Back to store
      </Button>
    </section>
  )
}

export function ForbiddenPage() {
  return (
    <MessagePage
      code="ERROR 403"
      title="This page is for administrators"
      body="Your account does not have access to it."
    />
  )
}

export function NotFoundPage() {
  return (
    <MessagePage
      code="ERROR 404"
      title="We could not find that page"
      body="It may have moved, or the link may be mistyped."
    />
  )
}
