import { cn } from '../../lib/cn'

export function Eyebrow({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn('text-eyebrow font-medium uppercase text-gold-text', className)}>
      {children}
    </span>
  )
}

type SectionHeadingProps = {
  eyebrow: string
  title: string
  className?: string
  /** Rendered title size; the spotlight panel uses a larger one. */
  titleClassName?: string
}

export function SectionHeading({
  eyebrow,
  title,
  className,
  titleClassName,
}: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2
        className={cn(
          'font-display text-h2-sm font-medium md:text-h2',
          titleClassName,
        )}
      >
        {title}
      </h2>
    </div>
  )
}
