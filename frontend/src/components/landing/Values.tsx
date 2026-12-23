const VALUES = [
  {
    title: 'Authentic',
    body: 'Every bottle sourced directly and sealed — never decanted, never diluted.',
  },
  {
    title: 'Long-lasting',
    body: 'High-concentration blends picked for Malaysian heat and humidity.',
  },
  {
    title: 'Fast delivery',
    body: 'Ships nationwide from our store, and you can follow each order from your account.',
  },
  {
    title: 'Real reviews',
    body: 'Ratings come from customers with an account, one review per perfume.',
  },
]

export function Values() {
  return (
    <section id="about" className="bg-ivory px-[5%] py-section" aria-label="Why shop with us">
      <div className="mx-auto grid max-w-content grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-10">
        {VALUES.map((value) => (
          <div key={value.title} className="flex flex-col gap-3 border-t border-gold pt-6">
            <h3 className="font-display text-[28px] font-medium">{value.title}</h3>
            <p className="text-[14px] leading-relaxed text-muted">{value.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
