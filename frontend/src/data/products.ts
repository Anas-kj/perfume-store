export type Product = {
  id: string
  name: string
  type: string
  price: string
  /** Bottle fill colour, used until real product photography exists. */
  color: string
  tag: string
  /**
   * Product photo. Falls back to the bottle illustration when empty.
   * Both files below are stand-ins — swap per product as real shots arrive.
   */
  imageSrc?: string
}

export const products: Product[] = [
  {
    id: 'amber-dusk',
    imageSrc: '/products/amouage-guidance-46.webp',
    name: 'Amber Dusk',
    type: 'Eau de Parfum · 100 ml',
    price: 'RM 189',
    color: '#D39A55',
    tag: 'BEST SELLER',
  },
  {
    id: 'noir-saffron',
    imageSrc: '/products/amouage-outlands.jpeg',
    name: 'Noir Saffron',
    type: 'Eau de Parfum · 100 ml',
    price: 'RM 209',
    color: '#B5644E',
    tag: 'BEST SELLER',
  },
  {
    id: 'velvet-oud',
    imageSrc: '/products/amouage-guidance-46.webp',
    name: 'Velvet Oud',
    type: 'Extrait de Parfum · 80 ml',
    price: 'RM 229',
    color: '#7B6290',
    tag: 'NEW',
  },
  {
    id: 'rose-majlis',
    imageSrc: '/products/amouage-outlands.jpeg',
    name: 'Rose Majlis',
    type: 'Eau de Parfum · 100 ml',
    price: 'RM 179',
    color: '#D78A9B',
    tag: 'TRENDING',
  },
]

export function productById(id: string): Product {
  const match = products.find((product) => product.id === id)
  if (!match) throw new Error(`Unknown product id: ${id}`)
  return match
}
