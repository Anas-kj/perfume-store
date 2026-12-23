import { collections } from '../../data/collections'
import { SectionHeading } from '../ui/SectionHeading'

export function Collections() {
  return (
    <section id="collections" className="bg-cream px-[5%] py-section">
      <div className="mx-auto flex max-w-content flex-col gap-10">
        <SectionHeading eyebrow="SHOP BY COLLECTION" title="Find what suits you" />

        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
          {collections.map((collection) => (
            <a
              key={collection.number}
              href={collection.href}
              className="flex flex-col justify-between gap-16 rounded-card border border-line bg-white p-7 text-ink"
            >
              <span className="text-[13px] tracking-[0.1em] text-subtle">
                {collection.number}
              </span>
              <span className="flex flex-col gap-2">
                <span className="font-display text-[34px] font-medium leading-tight">
                  {collection.name}
                </span>
                <span className="text-[14px] leading-relaxed text-muted">
                  {collection.description}
                </span>
                <span className="mt-2 text-[14px] font-medium text-gold-text">Shop now →</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
