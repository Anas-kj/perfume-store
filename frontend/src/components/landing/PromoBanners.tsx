import { Button } from '../ui/Button'

const BANNERS = [
  {
    eyebrow: 'SIGNATURE COLLECTION',
    title: 'The oud edit',
    body: 'Resinous agarwood, from everyday blends to aged extraits.',
    cta: 'Shop oud',
    to: '/perfumes?category=oud',
    panel: 'bg-promo-gold',
    eyebrowColor: 'text-promo-gold-ink',
  },
  {
    eyebrow: 'READY TO GIVE',
    title: 'Gift sets',
    body: 'Curated collections, boxed and ready to give.',
    cta: 'Shop gift sets',
    to: '/perfumes?category=gift-sets',
    panel: 'bg-promo-rose',
    eyebrowColor: 'text-promo-rose-ink',
  },
]

export function PromoBanners() {
  return (
    <section className="px-[5%] pb-section" aria-label="Featured collections">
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
            <Button to={banner.to} size="md" className="mt-[10px] h-12 self-start">
              {banner.cta}
            </Button>
          </div>
        ))}
      </div>
    </section>
  )
}
