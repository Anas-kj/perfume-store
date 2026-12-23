export type Review = {
  /** Placeholder until real, consented customer reviews are collected. */
  name: string
  text: string
  rating: number
  product: string
}

export const reviews: Review[] = [
  { name: '[Customer name]', text: '[Customer review text]', rating: 5, product: 'Amber Dusk' },
  { name: '[Customer name]', text: '[Customer review text]', rating: 5, product: 'Velvet Oud' },
  { name: '[Customer name]', text: '[Customer review text]', rating: 5, product: 'Rose Majlis' },
  { name: '[Customer name]', text: '[Customer review text]', rating: 5, product: 'Noir Saffron' },
]
