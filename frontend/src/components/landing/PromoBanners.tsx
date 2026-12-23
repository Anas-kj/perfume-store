import { Button } from '../ui/Button'

const BANNERS = [
  {
    eyebrow: 'SIGNATURE COLLECTION',
    title: 'Save 30–50%',
    body: 'On selected eau de parfums, while stocks last.',
    cta: 'Shop sale',
    href: '#bestsellers',
    panel: 'bg-promo-gold',
    eyebrowColor: 'text-promo-gold-ink',
  },
  {
    eyebrow: 'LIMITED-TIME GIFT SETS',
    title: 'His & Hers sets',
    body: 'Two full-size bottles, gift-boxed and ready to give.',
    cta: 'Shop gift sets',
    href: '#bestsellers',
    panel: 'bg-promo-rose',
    eyebrowColor: 'text-promo-rose-ink',
  },
]

export function PromoBanners() {
  return (
    <section className="px-[5%] pb-section" aria-label="Current offers">
      <div className="mx-auto grid max-w-content grid-cols-[repeat(auto-fit,minmax(min(360px,100%),1fr))] gap-6">
        {BANNERS.map((banner) => (
          <div
            key={banner.title}
            className={`flex flex-col gap-[14px] rounded-tile p-7 text-ink md:p-11 ${banner.panel}`}
          >
            <span
              className={`text-[12px] font-semibold uppercase tracking-[0.3em] ${banner.eyebrowColor}`}
            >
              {banner.eyebrow}
            </span>
            <span className="font-display text-[40px] font-semibold leading-none md:text-[48px]">
              {banner.title}
            </span>
            <span className="text-[15px]">{banner.body}</span>
            <Button href={banner.href} size="md" className="mt-[10px] h-12 self-start">
              {banner.cta}
            </Button>
          </div>
        ))}
      </div>
    </section>
  )
}
