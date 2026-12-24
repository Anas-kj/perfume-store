export function Eyebrow({ children }: { children: string }) {
  return <span className="text-eyebrow font-medium uppercase text-gold-text">{children}</span>
}

export function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="flex flex-col gap-3">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="font-display text-h2-sm font-medium md:text-h2">{title}</h2>
    </div>
  )
}
